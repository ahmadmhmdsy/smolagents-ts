import { describe, expect, it } from "vitest";
import { CodeAgent, type AgentEvent, type RunResult } from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import { CROSSING_SECONDS_CODE, unitConversion, webSearch } from "../src/sandboxed-execution.js";
import { scriptedCodeModel } from "../src/model-scripts.js";

/**
 * Upstream runs one agent under four remote executors. This recreation keeps the agent and the
 * question and swaps the executor for the shipped QuickJS one, then exercises the executor
 * contract the example demonstrates: code computes and answers, the guest cannot reach the host,
 * a runaway program is stopped by the timeout, and tool calls cross the bridge.
 */
describe("sandboxed_execution recreation", () => {
  const QUESTION =
    "How many seconds would it take for a leopard at full speed to run through Pont des Arts?";

  async function run(
    agent: CodeAgent,
    task: string,
  ): Promise<{ readonly result: RunResult; readonly events: AgentEvent[] }> {
    const events: AgentEvent[] = [];
    let result: RunResult | undefined;
    for await (const event of agent.stream(task)) {
      events.push(event);
      if (event.type === "run.completed") result = event.result;
    }
    if (result === undefined) throw new Error("the run did not complete");
    return { result, events };
  }

  it("computes the answer in the QuickJS realm", async () => {
    const agent = new CodeAgent({
      model: scriptedCodeModel([
        {
          thought:
            "Search for both facts, convert the speed to metres per second, then divide the bridge length by it.",
          code: CROSSING_SECONDS_CODE,
        },
      ]),
      tools: [webSearch, unitConversion],
      executor: new QuickJSExecutor(),
    });

    const { result } = await run(agent, QUESTION);
    expect(String(result.output)).toBe("9.6 seconds");
  });

  it("cannot reach process, require or fetch from the guest, and still answers", async () => {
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

    const { result } = await run(agent, "What host objects can this guest reach?");
    const attempts = JSON.parse(String(result.output)) as Record<string, string>;
    expect(attempts.process).toContain("ReferenceError");
    expect(attempts.require).toContain("ReferenceError");
    expect(attempts.fetch).toContain("ReferenceError");
    expect(attempts.processGlobal).toBe("undefined");
    expect(attempts.requireGlobal).toBe("undefined");
  });

  it("stops a runaway guest at the execution timeout and keeps the typed error", async () => {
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

    const { result, events } = await run(agent, "Loop forever and then answer.");
    expect(String(result.output)).toBe("stopped after timeout");

    const failed = agent.steps.find((step) => step.kind === "action" && step.error !== undefined);
    if (failed?.kind !== "action") throw new Error("the runaway step is not in memory");
    expect(failed.error?.name).toBe("AgentTimeoutError");
    expect(failed.error?.code).toBe("AGENT_TIMEOUT");
    expect(failed.error?.message).toContain("timed out after 50 ms");
    expect(failed.observations).toContain("Code execution timed out after 50 ms");

    const reported = events.filter(
      (event): event is Extract<AgentEvent, { type: "observation.completed" }> =>
        event.type === "observation.completed",
    );
    expect(reported.some((event) => event.text.includes("timed out after 50 ms"))).toBe(true);
  });

  it("passes tool calls through the bridge with their arguments and results", async () => {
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

    const { events } = await run(agent, QUESTION);
    const requested = events.filter(
      (event): event is Extract<AgentEvent, { type: "action.requested" }> =>
        event.type === "action.requested",
    );
    const answered = events.filter(
      (event): event is Extract<AgentEvent, { type: "action.result" }> =>
        event.type === "action.result",
    );
    expect(requested.map((event) => event.name)).toEqual(["web_search", "convert_units"]);
    expect(requested[0]?.args).toEqual({ query: "leopard speed and Pont des Arts length" });
    expect(requested[1]?.args).toEqual({ kmPerHour: 58 });
    expect(answered.map((event) => event.name)).toEqual(["web_search", "convert_units"]);
    expect(String(answered[0]?.output)).toContain("155 metres");
    expect(answered[1]?.output).toBe((58 * 1000) / 3600);
  });
});
