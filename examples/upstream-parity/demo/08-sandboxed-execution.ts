import { CodeAgent, type AgentEvent } from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import { CROSSING_SECONDS_CODE, unitConversion, webSearch } from "../src/sandboxed-execution.js";
import { scriptedCodeModel } from "../src/model-scripts.js";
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
 * Upstream: examples/sandboxed_execution.py
 *
 * The same question under an isolated executor: code computes, the guest cannot touch the
 * host, a runaway program is cut off, and tool calls cross the bridge. Upstream runs one
 * executor per remote backend; this shows the same contract on the shipped QuickJS realm.
 */

const QUESTION =
  "How many seconds would it take for a leopard at full speed to run through Pont des Arts?";

export async function main(): Promise<void> {
  printHeader({
    index: 8,
    total: 9,
    slug: "sandboxed-execution",
    upstream: "examples/sandboxed_execution.py",
    shows:
      "The agent's code runs in a QuickJS-WASM realm. The guest computes from two tool results, " +
      "cannot reach process/require/fetch, a while(true) is stopped by the execution timeout, " +
      "and tool arguments and results cross the bridge intact.",
    substitutes:
      "Only the shipped QuickJS backend runs: Docker needs a daemon, E2B a key, and Modal and " +
      "Blaxel have no backend here. The web-search facts are fixed, and the model transcript " +
      "is scripted.",
  });

  printTask(QUESTION);

  section("1. code computes the answer in the realm");
  {
    const agent = new CodeAgent({
      model: scriptedCodeModel([
        {
          thought:
            "Search for both facts, convert the speed to metres per second, then divide the " +
            "bridge length by it.",
          code: CROSSING_SECONDS_CODE,
        },
      ]),
      tools: [webSearch, unitConversion],
      executor: new QuickJSExecutor(),
    });
    const { result } = await streamRun(agent, QUESTION);
    printResult(result);
    printFacts(result);
    keyValue("answer", result.output);
  }

  section("2. the guest cannot reach host objects");
  {
    const agent = new CodeAgent({
      model: scriptedCodeModel([
        {
          thought:
            "Probe the host objects the guest must not have, catch the failures, and report what happened.",
          code: [
            "const attempts = {};",
            'try { process.exit(1); attempts.process = "reachable"; } catch (error) { attempts.process = error.name + ": " + error.message; }',
            'try { require("node:fs"); attempts.require = "reachable"; } catch (error) { attempts.require = error.name + ": " + error.message; }',
            'try { fetch("https://example.com"); attempts.fetch = "reachable"; } catch (error) { attempts.fetch = error.name + ": " + error.message; }',
            "attempts.processGlobal = typeof globalThis.process;",
            "attempts.requireGlobal = typeof globalThis.require;",
            "final_answer(JSON.stringify(attempts));",
          ].join("\n"),
        },
      ]),
      tools: [webSearch],
      executor: new QuickJSExecutor(),
    });
    const { result } = await streamRun(agent, "What host objects can this guest reach?");
    const attempts = JSON.parse(String(result.output)) as Record<string, string>;
    for (const [name, value] of Object.entries(attempts)) keyValue(name, value);
    note(
      "Every probe fails inside the realm; the host objects are not merely hidden, they are absent.",
    );
  }

  section("3. a runaway guest is stopped by the execution timeout");
  {
    const agent = new CodeAgent({
      model: scriptedCodeModel([
        {
          thought: "This loop never ends, so the executor's deadline has to stop it.",
          code: "let i = 0;\nwhile (true) { i += 1; }",
        },
        {
          thought: "The loop was stopped; answer now so the run records what happened.",
          code: 'final_answer("stopped after timeout");',
        },
      ]),
      tools: [webSearch],
      executor: new QuickJSExecutor(),
      executionTimeoutMs: 50,
    });
    const { result } = await streamRun(agent, "Loop forever and then answer.");
    keyValue("answer after timeout", result.output);
    const failed = agent.steps.find((step) => step.kind === "action" && step.error !== undefined);
    if (failed?.kind === "action" && failed.error !== undefined) {
      keyValue("typed error", failed.error.name + " (" + failed.error.code + ")");
      keyValue("message", failed.error.message);
    }
    note("The loop is cut at the step deadline and the agent can still answer in a later step.");
  }

  section("4. tool calls cross the bridge with their arguments and results");
  {
    const agent = new CodeAgent({
      model: scriptedCodeModel([
        {
          thought: "Call both tools and let the guest compute from their results.",
          code: CROSSING_SECONDS_CODE,
        },
      ]),
      tools: [webSearch, unitConversion],
      executor: new QuickJSExecutor(),
    });
    const { events } = await streamRun(agent, QUESTION);
    const requested = events.filter(
      (event): event is Extract<AgentEvent, { type: "action.requested" }> =>
        event.type === "action.requested",
    );
    const answered = events.filter(
      (event): event is Extract<AgentEvent, { type: "action.result" }> =>
        event.type === "action.result",
    );
    for (const [index, request] of requested.entries()) {
      keyValue(
        "call " + String(index + 1),
        request.name + "(" + JSON.stringify(request.args) + ")",
      );
      keyValue("result " + String(index + 1), answered[index]?.output);
    }
  }

  printDivider();
}

runAsScript(import.meta.url, main);
