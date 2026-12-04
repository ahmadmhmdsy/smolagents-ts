import { describe, expect, it } from "vitest";
import {
  CodeAgent,
  ScriptedExecutor,
  finalAnswerResult,
  type AgentEvent,
  type RunResult,
} from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import { hashingEmbedder, Retriever } from "@smolagents-ts/retrieval";
import {
  Bm25Index,
  PASSAGES,
  QUESTIONS,
  firstDocumentBlock,
  retrieverTool,
} from "../src/rag-bm25.js";
import { directToolContext, scriptedCodeModel } from "../src/model-scripts.js";

/**
 * The upstream file asks a live model to find documentation for one question, using a BM25
 * retriever wrapped as a tool. This recreation replays two code turns that retrieve for two
 * questions, against the same tool contract, with a real executor and a real loop; only the
 * dataset, the model and the retriever's implementation are replaced (see src/rag-bm25.ts).
 */
describe("rag recreation", () => {
  /** Code that runs one retrieval and keeps the answer on the guest's global object. */
  const retrieveCode = (query: string, target: string): string =>
    "globalThis." + target + " = await retriever({ query: " + JSON.stringify(query) + " });";

  /** Runs one task and collects its terminal events, failing when the run did not complete. */
  async function complete(agent: CodeAgent, task: string, reset: boolean): Promise<RunResult> {
    let result: RunResult | undefined;
    for await (const event of agent.stream(task, { reset })) {
      if (event.type === "run.completed") result = event.result;
    }
    if (result === undefined) throw new Error("the run did not complete");
    return result;
  }

  it("retrieves twice for two questions in one multi-step scripted run", async () => {
    const first = QUESTIONS[0];
    const second = QUESTIONS[1];
    if (first === undefined || second === undefined) throw new Error("the questions are missing");
    const model = scriptedCodeModel([
      {
        thought:
          "I should look up whether the forward or the backward pass is more expensive, using the retriever tool as its description asks (an affirmative, lexical query).",
        code: retrieveCode(first.query, "firstPassages"),
      },
      {
        thought:
          "The first passage answers the slower-pass question. Now I should look up what happens after the backward pass, and answer both questions from the two retrievals.",
        code:
          retrieveCode(second.query, "secondPassages") +
          "\n" +
          "final_answer(JSON.stringify({ first: globalThis.firstPassages, second: globalThis.secondPassages }));",
      },
    ]);
    const agent = new CodeAgent({
      model,
      tools: [retrieverTool()],
      executor: new QuickJSExecutor(),
    });

    const task = first.question + " " + second.question;
    const events: AgentEvent[] = [];
    let result: RunResult | undefined;
    for await (const event of agent.stream(task)) {
      events.push(event);
      if (event.type === "run.completed") result = event.result;
    }
    if (result === undefined) throw new Error("the run did not complete");

    const requested = events.filter(
      (event): event is Extract<AgentEvent, { type: "action.requested" }> =>
        event.type === "action.requested" && event.name === "retriever",
    );
    const answered = events.filter(
      (event): event is Extract<AgentEvent, { type: "action.result" }> =>
        event.type === "action.result" && event.name === "retriever",
    );
    expect(requested.map((event) => event.args)).toEqual([
      { query: first.query },
      { query: second.query },
    ]);
    expect(answered).toHaveLength(2);
    expect(model.calls).toHaveLength(2);

    const output = JSON.parse(String(result.output)) as { first: string; second: string };
    expect(firstDocumentBlock(output.first)).toContain(first.expectedPhrase);
    expect(firstDocumentBlock(output.second)).toContain(second.expectedPhrase);
  });

  /**
   * Upstream keeps one agent alive and calls `agent.memory.reset()` between questions. This port
   * expresses that boundary as `RunOptions.reset`, whose default is true: every run starts from a
   * clean memory, and `reset: false` is the documented opt-out that continues the previous
   * transcript. The executor here is the published `ScriptedExecutor` double rather than the
   * QuickJS one, because a `CodeAgent` disposes its executor after every terminal event and the
   * QuickJS executor refuses a second run (asserted in the next test). The retrieval text the
   * first run answered with is produced on the host through the same BM25 tool, so the transcript
   * assertions below are about the memory boundary, not about a second sandbox execution.
   */
  it("starts every run from a clean memory and continues it only when asked", async () => {
    const first = QUESTIONS[0];
    const second = QUESTIONS[1];
    if (first === undefined || second === undefined) throw new Error("the questions are missing");
    const tool = retrieverTool();
    const retrieveOnHost = async (query: string): Promise<string> =>
      String(await tool.execute({ query }, directToolContext()));
    const firstAnswer = await retrieveOnHost(first.query);
    const secondAnswer = await retrieveOnHost(second.query);
    expect(firstAnswer).toContain(first.expectedPhrase);

    let executions = 0;
    const executor = new ScriptedExecutor({
      handler: () => {
        executions += 1;
        if (executions === 1) return finalAnswerResult(firstAnswer);
        if (executions === 2) return finalAnswerResult(secondAnswer);
        return finalAnswerResult("continued");
      },
    });
    const model = scriptedCodeModel([
      {
        thought: "Retrieve the passage that compares the two passes, then answer.",
        code: retrieveCode(first.query, "retrieved") + "\nfinal_answer(globalThis.retrieved);",
      },
      {
        thought: "Retrieve the passage about the optimizer, then answer; this run starts fresh.",
        code: retrieveCode(second.query, "retrieved") + "\nfinal_answer(globalThis.retrieved);",
      },
      {
        thought: "This run continues the previous memory; answer without retrieving again.",
        code: 'final_answer("continued");',
      },
    ]);
    const agent = new CodeAgent({ model, tools: [tool], executor });

    const firstResult = await complete(agent, first.question, true);
    expect(String(firstResult.output)).toContain(first.expectedPhrase);

    // The default reset drops the earlier task and its retrieval before the second run's first
    // model call, so the earlier answer cannot appear in the new run's messages.
    const secondResult = await complete(agent, second.question, true);
    expect(String(secondResult.output)).toContain(second.expectedPhrase);
    const secondTranscript = JSON.stringify(model.calls[1]);
    expect(secondTranscript).toContain(second.question);
    expect(secondTranscript).not.toContain(first.question);
    expect(secondTranscript).not.toContain(first.expectedPhrase);
    expect(JSON.stringify(agent.steps)).not.toContain(first.question);

    // The opt-out continues the same memory, which is the other half of the upstream behaviour.
    const thirdResult = await complete(agent, "Continue from the earlier run.", false);
    expect(String(thirdResult.output)).toBe("continued");
    const continuationTranscript = JSON.stringify(model.calls[2]);
    expect(continuationTranscript).toContain(second.question);
    expect(continuationTranscript).toContain("Continue from the earlier run.");
    expect(JSON.stringify(agent.steps)).toContain(second.question);
    expect(JSON.stringify(agent.steps)).toContain("Continue from the earlier run.");
  });

  it("reports the executor gap when one agent is reused with the shipped QuickJS executor", async () => {
    const model = scriptedCodeModel([
      {
        thought: "Retrieve the passage that compares the two passes, then answer.",
        code:
          retrieveCode(QUESTIONS[0]?.query ?? "", "retrieved") +
          "\nfinal_answer(globalThis.retrieved);",
      },
      {
        thought: "A second question on the same agent.",
        code: 'final_answer("second run");',
      },
    ]);
    const agent = new CodeAgent({
      model,
      tools: [retrieverTool()],
      executor: new QuickJSExecutor(),
    });

    const firstResult = await complete(agent, QUESTIONS[0]?.question ?? "", true);
    expect(String(firstResult.output)).toContain(QUESTIONS[0]?.expectedPhrase);

    const events: AgentEvent[] = [];
    for await (const event of agent.stream(QUESTIONS[1]?.question ?? "", { reset: true })) {
      events.push(event);
    }
    const failed = events.find(
      (event): event is Extract<AgentEvent, { type: "run.failed" }> => event.type === "run.failed",
    );
    expect(events.some((event) => event.type === "run.completed")).toBe(false);
    expect(failed?.error.name).toBe("AgentExecutionError");
    expect(failed?.error.code).toBe("AGENT_EXECUTION");
    expect(failed?.error.message).toContain("disposed");
    expect(failed?.error.message).toContain("one instance serves one run");
  });

  /**
   * The shipped retrieval package on the same passages and queries, with its offline
   * `hashingEmbedder` (deterministic feature hashing, no network). This is compared with the
   * BM25 path above: BM25 weights rare terms by idf and normalises by length; the hashing
   * embedder is a plain cosine over hashed word counts, so common words weigh the same as rare
   * ones. It is lexical, not semantic — the package's semantic path is
   * `openAICompatibleEmbedder` plus a model, which needs a network endpoint and a key, so it is
   * not exercised here.
   */
  it("finds the same passages through the shipped retriever and the hashing embedder", async () => {
    const retriever = new Retriever({ embedder: hashingEmbedder(), k: 2 });
    await retriever.add(PASSAGES);

    const [first, second] = await Promise.all([
      retriever.retrieve(QUESTIONS[0]?.query ?? ""),
      retriever.retrieve(QUESTIONS[1]?.query ?? ""),
    ]);
    expect(first[0]?.id).toBe(QUESTIONS[0]?.expectedPassageId);
    expect(second[0]?.id).toBe(QUESTIONS[1]?.expectedPassageId);
    expect(first[0]?.score).toBeGreaterThan(0);
    expect(second[0]?.score).toBeGreaterThan(0);

    // The BM25 index and the package agree on both lexically close queries.
    const bm25 = new Bm25Index(PASSAGES);
    expect(bm25.search(QUESTIONS[0]?.query ?? "")[0]?.document.id).toBe(first[0]?.id);
    expect(bm25.search(QUESTIONS[1]?.query ?? "")[0]?.document.id).toBe(second[0]?.id);

    // A query that shares no word with the answer passage shows the difference: the shipped
    // offline path matches words, not meaning, so it surfaces a passage about gradients.
    const semanticQuery = await retriever.retrieve("reverse sweep gradient computation");
    expect(semanticQuery[0]?.id).not.toBe(QUESTIONS[0]?.expectedPassageId);
  });
});
