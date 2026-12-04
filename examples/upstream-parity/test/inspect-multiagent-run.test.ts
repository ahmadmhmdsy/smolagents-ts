import { describe, expect, it } from "vitest";
import {
  CodeAgent,
  FINAL_ANSWER_TOOL_NAME,
  MockModel,
  ToolCallingAgent,
  TraceBuilder,
  type ActionStep,
  type AgentEvent,
  type RunResult,
  type TokenUsage,
} from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import {
  DOUBLING_ANSWER,
  GDP_QUESTION,
  MANAGED_AGENT_DESCRIPTION,
  MANAGED_AGENT_NAME,
  searchAgentTools,
  visitWebpage,
  webSearch,
} from "../src/inspect-multiagent-run.js";
import { codeTurn, directToolContext, toolCall } from "../src/model-scripts.js";

/**
 * The upstream file runs a live manager model with a live web-search child, then prints the
 * manager's token usage and timing from the run result while Phoenix/OTel instrumentation records
 * the spans. This recreation replays the transcripts both models produced: the manager's one code
 * turn delegates to the child, the child's three tool turns answer from fixed fixtures, and the
 * loop, executor, managed-agent bridge and trace fold all run for real. Only the models and the
 * tools' remote data are replaced.
 */

function usage(inputTokens: number, outputTokens: number): TokenUsage {
  return { inputTokens, outputTokens, totalTokens: inputTokens + outputTokens };
}

/** The child's three turns, with the token usage each reported, so accounting is checkable. */
const CHILD_TURNS = [
  {
    content: "",
    finishReason: "tool_calls" as const,
    toolCalls: [toolCall("web_search", { query: "US GDP growth rate 2024" }, "child-search")],
    usage: usage(120, 18),
  },
  {
    content: "",
    finishReason: "tool_calls" as const,
    toolCalls: [
      toolCall("visit_webpage", { url: "https://data.example.org/rule-of-72" }, "child-visit"),
    ],
    usage: usage(180, 24),
  },
  {
    content: "",
    finishReason: "tool_calls" as const,
    toolCalls: [toolCall(FINAL_ANSWER_TOOL_NAME, { answer: DOUBLING_ANSWER }, "child-answer")],
    usage: usage(90, 40),
  },
];

const CHILD_TOTAL = usage(390, 82);
const MANAGER_TOTAL = usage(300, 60);

const MANAGER_CODE = [
  'const report = await search_agent({ task: "Find the US 2024 GDP growth rate and estimate the doubling time." });',
  "final_answer(report);",
].join("\n");

describe("inspect_multiagent_run recreation", () => {
  it("runs a manager with a managed child, then inspects usage, steps and the trace", async () => {
    const child = new ToolCallingAgent({
      model: new MockModel(CHILD_TURNS),
      tools: [...searchAgentTools],
    });
    const manager = new CodeAgent({
      model: new MockModel([
        {
          content: codeTurn(
            "Delegate the research to the search agent, then answer with its report.",
            MANAGER_CODE,
          ),
          usage: MANAGER_TOTAL,
        },
      ]),
      tools: [],
      managedAgents: [
        { name: MANAGED_AGENT_NAME, description: MANAGED_AGENT_DESCRIPTION, agent: child },
      ],
      executor: new QuickJSExecutor(),
    });

    const childEvents: AgentEvent[] = [];
    child.on((event) => childEvents.push(event));

    // Monitoring: upstream registers Phoenix/OTel instrumentation; here the same event stream is
    // folded into the OTel-shaped tree as it arrives, so the trace is built from what the run saw.
    const events: AgentEvent[] = [];
    let tick = 0;
    const traceBuilder = new TraceBuilder({ clock: () => (tick += 1) });
    let result: RunResult | undefined;
    for await (const event of manager.stream(GDP_QUESTION)) {
      events.push(event);
      traceBuilder.accept(event);
      if (event.type === "run.completed") result = event.result;
    }
    const trace = traceBuilder.finish();
    if (result === undefined) throw new Error("the manager run did not complete");

    const childRun = childEvents.find((event) => event.type === "run.completed");
    if (childRun?.type !== "run.completed") throw new Error("the child run did not complete");
    const childResult = childRun.result;

    // 1. The manager output is the child's report, wrapped in upstream's managed-agent template.
    const report =
      "Here is the final answer from your managed agent '" +
      MANAGED_AGENT_NAME +
      "':\n" +
      DOUBLING_ANSWER;
    expect(result.state).toBe("success");
    expect(result.output).toBe(report);
    expect(childResult.output).toBe(DOUBLING_ANSWER);
    expect((manager.model as MockModel).callCount).toBe(1);
    expect((child.model as MockModel).callCount).toBe(3);

    // 2. The child report is carried back to the manager as the delegation call's result: the
    // action step holds it on the search_agent tool call, and the loop's action.result event is the
    // observation the manager saw. This terminal step's own observations field is empty because
    // the same code turn called final_answer; the tool result is where the report travels.
    const actionSteps = result.steps.filter((step): step is ActionStep => step.kind === "action");
    expect(actionSteps).toHaveLength(1);
    const delegation = actionSteps[0]?.toolCalls.find((call) => call.name === MANAGED_AGENT_NAME);
    expect(delegation).toBeDefined();
    expect(delegation?.result).toBe(report);
    expect(actionSteps[0]?.isFinalAnswer).toBe(true);
    const answered = result.steps.find((step) => step.kind === "final_answer");
    expect(answered).toBeDefined();
    const carriedBack = events.find(
      (event) => event.type === "action.result" && event.name === MANAGED_AGENT_NAME,
    );
    if (carriedBack?.type !== "action.result") throw new Error("no action.result for the child");
    expect(carriedBack.output).toBe(report);

    // 3. Token accounting: each run result reports its own model turns. The manager result does
    // not fold the child's turns in: this implementation keeps per-agent accounting, so the sum
    // lives in the two results (manager + child), not in the manager's result alone.
    expect(result.tokenUsage).toEqual(MANAGER_TOTAL);
    expect(childResult.tokenUsage).toEqual(CHILD_TOTAL);
    expect(result.tokenUsage.totalTokens + childResult.tokenUsage.totalTokens).toBe(832);

    // 4. The child's events carry the managed path the manager delegated under, and the manager's
    // own events carry the root path: the same attribution the instrumentation records.
    expect(childEvents.length).toBeGreaterThan(0);
    for (const event of childEvents) expect(event.agentPath).toEqual([MANAGED_AGENT_NAME]);
    for (const event of events) expect(event.agentPath).toEqual([]);

    // 5. The OTel-shaped trace has the run/step/tool span names the upstream instrumentation
    // produces, and the root carries the run's usage and state.
    expect(trace.name).toBe("run");
    expect(trace.status).toBe("ok");
    expect(trace.attributes.state).toBe("success");
    expect(trace.attributes.usage).toEqual(MANAGER_TOTAL);
    expect(trace.children.map((span) => span.name)).toEqual(["step.0"]);
    const stepSpan = trace.children[0];
    expect(stepSpan?.children.map((span) => span.name)).toEqual(["tool." + MANAGED_AGENT_NAME]);
    const toolSpan = stepSpan?.children[0];
    expect(toolSpan?.attributes.name).toBe(MANAGED_AGENT_NAME);
    expect(toolSpan?.attributes.output).toBe(report);
    expect(JSON.stringify(toolSpan?.attributes.args)).toContain("Find the US 2024 GDP growth rate");
    expect(typeof toolSpan?.attributes.durationMs).toBe("number");
  });

  it("answers the child's two tools from fixed fixtures, and reports an unknown page", async () => {
    expect(
      await webSearch.execute({ query: "US GDP growth rate 2024" }, directToolContext()),
    ).toContain("real GDP grew 2.5 percent in 2024");
    expect(await webSearch.execute({ query: "unrecorded query" }, directToolContext())).toBe(
      "No results found for unrecorded query.",
    );
    expect(
      await visitWebpage.execute(
        { url: "https://data.example.org/rule-of-72" },
        directToolContext(),
      ),
    ).toContain("72 / 2.5 = 28.8 years");
    expect(
      await visitWebpage.execute({ url: "https://data.example.org/missing" }, directToolContext()),
    ).toBe("Error: no page recorded for https://data.example.org/missing.");
  });
});
