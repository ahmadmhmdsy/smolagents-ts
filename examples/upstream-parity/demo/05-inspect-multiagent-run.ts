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
} from "../src/inspect-multiagent-run.js";
import { codeTurn, toolCall } from "../src/model-scripts.js";
import {
  formatValue,
  keyValue,
  printDivider,
  printHeader,
  printResult,
  printTask,
  runAsScript,
  section,
} from "./transcript.js";

/**
 * Upstream: examples/inspect_multiagent_run.py
 *
 * A manager CodeAgent delegates to a web-search ToolCallingAgent, then the run is inspected:
 * token usage, action steps and the trace. What to watch: the child's report travels back as
 * the delegation call's result, the manager's own result does not fold in the child's tokens,
 * and the same event stream folds into an OTel-shaped span tree.
 */

interface TraceSpanLike {
  readonly name: string;
  readonly status: string;
  readonly attributes: Readonly<Record<string, unknown>>;
  readonly children: readonly TraceSpanLike[];
}

function usage(inputTokens: number, outputTokens: number): TokenUsage {
  return { inputTokens, outputTokens, totalTokens: inputTokens + outputTokens };
}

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

const MANAGER_TOTAL = usage(300, 60);

const MANAGER_CODE = [
  'const report = await search_agent({ task: "Find the US 2024 GDP growth rate and estimate the doubling time." });',
  "final_answer(report);",
].join("\n");

function printTrace(span: TraceSpanLike, depth: number): void {
  const indent = "  ".repeat(depth);
  console.log(indent + "- " + span.name + " [" + span.status + "]");
  const attributes = span.attributes;
  if (attributes["state"] !== undefined)
    console.log(indent + "    state: " + formatValue(attributes["state"]));
  if (attributes["usage"] !== undefined)
    console.log(indent + "    usage: " + formatValue(attributes["usage"]));
  if (attributes["name"] !== undefined)
    console.log(indent + "    tool: " + formatValue(attributes["name"]));
  if (attributes["args"] !== undefined)
    console.log(indent + "    args: " + formatValue(attributes["args"]));
  if (attributes["output"] !== undefined)
    console.log(indent + "    output: " + formatValue(attributes["output"]));
  if (attributes["durationMs"] !== undefined)
    console.log(indent + "    durationMs: " + formatValue(attributes["durationMs"]));
  for (const child of span.children) printTrace(child, depth + 1);
}

export async function main(): Promise<void> {
  printHeader({
    index: 5,
    total: 9,
    slug: "inspect-multiagent-run",
    upstream: "examples/inspect_multiagent_run.py",
    shows:
      "A manager delegates research to a child agent, then the finished run is inspected. The " +
      "manager gets the child's report wrapped in the managed-agent template; usage, steps and " +
      "an OTel-shaped trace are read back per agent.",
    substitutes:
      "Both models replay scripted transcripts, and the two web tools answer from fixed " +
      "pages instead of the live web. The managed-agent bridge, the executor and the trace " +
      "fold are the real ones; Phoenix/OpenInference exporting is not recreated.",
  });

  printTask(GDP_QUESTION);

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

  const traceBuilder = new TraceBuilder({
    clock: (() => {
      let tick = 0;
      return () => (tick += 1);
    })(),
  });
  const events: AgentEvent[] = [];
  let result: RunResult | undefined;
  for await (const event of manager.stream(GDP_QUESTION)) {
    events.push(event);
    traceBuilder.accept(event);
    if (event.type === "run.completed") result = event.result;
  }
  if (result === undefined) throw new Error("the manager run did not complete");
  const trace = traceBuilder.finish();

  const childRun = childEvents.find((event) => event.type === "run.completed");
  if (childRun?.type !== "run.completed") throw new Error("the child run did not complete");
  const childResult = childRun.result;

  printResult(result);

  section("per-agent accounting");
  keyValue("manager tokens", result.tokenUsage);
  keyValue("child tokens", childResult.tokenUsage);
  keyValue("manager + child", result.tokenUsage.totalTokens + childResult.tokenUsage.totalTokens);
  console.log("  The manager's result does not fold in the child's tokens: each run reports its");
  console.log("  own turns, which is where the sum lives.");

  section("delegation as the action step records it");
  const actionStep = result.steps.find((step): step is ActionStep => step.kind === "action");
  const delegation = actionStep?.toolCalls.find((call) => call.name === MANAGED_AGENT_NAME);
  keyValue("delegation call", delegation?.name ?? "(none)");
  keyValue("report carried back", delegation?.result);

  section("OTel-shaped trace, folded from the same event stream");
  printTrace(trace as unknown as TraceSpanLike, 0);

  section("child events carry the managed path");
  keyValue("child events", childEvents.length);
  keyValue("child agentPath", childEvents[0]?.agentPath ?? "(none)");
  keyValue("root agentPath", events[0]?.agentPath ?? "(none)");

  printFactsLine(result);
  printDivider();
}

function printFactsLine(result: RunResult): void {
  console.log("");
  console.log(
    "  manager steps: " +
      String(result.steps.length) +
      " · manager tokens: " +
      String(result.tokenUsage.totalTokens),
  );
}

runAsScript(import.meta.url, main);
