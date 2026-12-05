import {
  CodeAgent,
  ScriptedExecutor,
  finalAnswerResult,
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
import {
  keyValue,
  note,
  printDivider,
  printFacts,
  printHeader,
  printResult,
  printTask,
  runAsScript,
  section,
  streamRun,
} from "./transcript.js";

/**
 * Upstream: examples/rag.py
 *
 * A question is answered from retrieved documentation. What to watch: the retriever is a
 * plain tool, the model writes two retrieval calls in one run, and the two passages it gets
 * back are where the answer comes from.
 */

function retrieveCode(query: string, target: string): string {
  return "globalThis." + target + " = await retriever({ query: " + JSON.stringify(query) + " });";
}

async function complete(agent: CodeAgent, task: string, reset: boolean): Promise<RunResult> {
  const { result } = await streamRun(agent, task, { reset });
  return result;
}

export async function main(): Promise<void> {
  printHeader({
    index: 7,
    total: 9,
    slug: "rag-bm25",
    upstream: "examples/rag.py",
    shows:
      "A user-space Okapi BM25 index is wrapped in a retriever tool; a CodeAgent retrieves " +
      "twice for two questions and answers from the passages. A second part shows the memory " +
      "boundary (reset vs continuation), and a third the shipped retriever on the same corpus.",
    substitutes:
      "Six fixed passages replace the HuggingFace documentation dataset; BM25 is implemented " +
      "in the example instead of LangChain's BM25Retriever; the model transcript is scripted. " +
      "The tool contract and the executed retrieval code are the upstream ones.",
  });

  const first = QUESTIONS[0];
  const second = QUESTIONS[1];
  if (first === undefined || second === undefined) throw new Error("the questions are missing");

  printTask(first.question + " / " + second.question);

  section("one multi-step run, two retrievals");
  {
    const agent = new CodeAgent({
      model: scriptedCodeModel([
        {
          thought:
            "I should look up whether the forward or the backward pass is more expensive, using " +
            "the retriever tool as its description asks (an affirmative, lexical query).",
          code: retrieveCode(first.query, "firstPassages"),
        },
        {
          thought:
            "The first passage answers the slower-pass question. Now look up what happens after " +
            "the backward pass, and answer both questions from the two retrievals.",
          code:
            retrieveCode(second.query, "secondPassages") +
            "\n" +
            "final_answer(JSON.stringify({ first: globalThis.firstPassages, second: globalThis.secondPassages }));",
        },
      ]),
      tools: [retrieverTool()],
      executor: new QuickJSExecutor(),
    });
    const { result } = await streamRun(agent, first.question + " " + second.question);
    printResult(result);
    printFacts(result);
    const output = JSON.parse(String(result.output)) as { first: string; second: string };
    keyValue("first answer cites", firstDocumentBlock(output.first).includes(first.expectedPhrase));
    keyValue(
      "second answer cites",
      firstDocumentBlock(output.second).includes(second.expectedPhrase),
    );
  }

  section("retrieval quality: BM25 vs the shipped retriever");
  {
    const bm25 = new Bm25Index(PASSAGES);
    for (const question of QUESTIONS) {
      const hits = bm25.search(question.query);
      keyValue(
        "BM25 for " + question.id,
        hits.map((hit) => hit.document.id + " (" + hit.score.toFixed(2) + ")"),
      );
    }
    const shipped = new Retriever({ embedder: hashingEmbedder(), k: 2 });
    await shipped.add(PASSAGES);
    for (const question of QUESTIONS) {
      const hits = await shipped.retrieve(question.query);
      keyValue(
        "shipped for " + question.id,
        hits.map((hit) => hit.id),
      );
    }
    note(
      "Both are lexical: the shipped offline embedder hashes word counts, BM25 weights rare " +
        "terms by idf. A query whose words do not overlap the answer ('reverse sweep gradient " +
        "computation') misses the backward-pass passage on this offline path; the semantic " +
        "path needs a network embedding endpoint.",
    );
  }

  section("memory boundary: reset (default) vs continuation");
  {
    const tool = retrieverTool();
    const retrieveOnHost = async (query: string): Promise<string> =>
      String(await tool.execute({ query }, directToolContext()));
    const firstAnswer = await retrieveOnHost(first.query);
    const secondAnswer = await retrieveOnHost(second.query);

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
    let executions = 0;
    const executor = new ScriptedExecutor({
      handler: () => {
        executions += 1;
        if (executions === 1) return finalAnswerResult(firstAnswer);
        if (executions === 2) return finalAnswerResult(secondAnswer);
        return finalAnswerResult("continued");
      },
    });
    const agent = new CodeAgent({ model, tools: [tool], executor });

    const one = await complete(agent, first.question, true);
    keyValue("first run cites its passage", String(one.output).includes(first.expectedPhrase));

    const two = await complete(agent, second.question, true);
    keyValue("second run cites its passage", String(two.output).includes(second.expectedPhrase));
    keyValue(
      "fresh run transcript holds the earlier question",
      JSON.stringify(model.calls[1]).includes(first.question),
    );

    const three = await complete(agent, "Continue from the earlier run.", false);
    keyValue("continued output", three.output);
    keyValue(
      "continued transcript holds the second question",
      JSON.stringify(model.calls[2]).includes(second.question),
    );
    note(
      "A fresh run starts from clean memory by default; { reset: false } is the documented " +
        "opt-out that keeps the earlier transcript, which is upstream's agent.memory.reset() " +
        "boundary expressed as a run option.",
    );
  }

  section("known gap: reusing one agent with the shipped QuickJS executor");
  {
    const agent = new CodeAgent({
      model: scriptedCodeModel([
        {
          thought: "Retrieve the passage that compares the two passes, then answer.",
          code: retrieveCode(first.query, "retrieved") + "\nfinal_answer(globalThis.retrieved);",
        },
        { thought: "A second question on the same agent.", code: 'final_answer("second run");' },
      ]),
      tools: [retrieverTool()],
      executor: new QuickJSExecutor(),
    });
    await complete(agent, first.question, true);
    try {
      await complete(agent, second.question, true);
      keyValue("second run", "unexpectedly succeeded");
    } catch (error) {
      keyValue("second run", (error as Error).message);
      note(
        "The QuickJS executor is documented as one-run-only and an agent disposes its executor " +
          "when a run ends. Reusing one agent therefore needs a fresh executor; the report " +
          "records the ergonomics as an open decision (task T-87).",
      );
    }
  }

  printDivider();
}

runAsScript(import.meta.url, main);
