import { describe, expect, it } from "vitest";
import { CodeAgent, type AgentEvent } from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import { GatedModel, StartGate } from "../src/async-agent-do-web-search.js";

/**
 * The upstream file wraps a synchronous agent run in a Starlette handler and hands it to a worker
 * thread with `anyio.to_thread.run_sync`. This port's run is already async, so the recreation drops
 * the thread hand-off and the HTTP layer (the deterministic substitution) and tests the async
 * contract that remains: awaiting a run yields the result, a stream's events arrive in order, and
 * two independent runs can be in flight at the same time. The gate replaces all timing: each model
 * turn parks on it, so "both started before either finished" is an order fact, not a clock fact.
 */

function agentFor(model: GatedModel): CodeAgent {
  return new CodeAgent({ model, tools: [], executor: new QuickJSExecutor() });
}

describe("async_agent_main recreation", () => {
  it("runs two agents concurrently and both model calls start before either returns", async () => {
    const gate = new StartGate(2);
    const modelA = new GatedModel({
      label: "a",
      thought: "The first agent answers its own task.",
      code: 'final_answer("agent A answered");',
      gate,
    });
    const modelB = new GatedModel({
      label: "b",
      thought: "The second agent answers its own task.",
      code: 'final_answer("agent B answered");',
      gate,
    });
    const agentA = agentFor(modelA);
    const agentB = agentFor(modelB);

    let settledA = false;
    let settledB = false;
    const runA = agentA.run("first task").then((result) => {
      settledA = true;
      return result;
    });
    const runB = agentB.run("second task").then((result) => {
      settledB = true;
      return result;
    });

    // Both runs are now waiting inside their model's first call; nothing opens the gate yet.
    await gate.whenBothStarted();
    expect(gate.starts).toBe(2);
    expect(modelA.startCount).toBe(1);
    expect(modelB.startCount).toBe(1);
    expect(settledA).toBe(false);
    expect(settledB).toBe(false);

    gate.open();
    const [resultA, resultB] = await Promise.all([runA, runB]);
    expect(resultA.state).toBe("success");
    expect(resultA.output).toBe("agent A answered");
    expect(resultB.state).toBe("success");
    expect(resultB.output).toBe("agent B answered");
    expect(settledA).toBe(true);
    expect(settledB).toBe(true);

    // Each agent's model saw its own task, in its own run, not the other agent's.
    expect(JSON.stringify(modelA.calls[0])).toContain("first task");
    expect(JSON.stringify(modelB.calls[0])).toContain("second task");
    expect(modelA.calls).toHaveLength(1);
    expect(modelB.calls).toHaveLength(1);
  });

  it("awaits a run's result and streams one run's events in order", async () => {
    const gate = new StartGate(1);
    gate.open();
    const model = new GatedModel({
      label: "single",
      thought: "The task needs a direct answer.",
      code: 'final_answer("streamed answer");',
      gate,
    });
    const agent = agentFor(model);

    // The async half of the endpoint contract: run returns a promise of the finished result.
    const pending = agent.run("answer the task");
    expect(pending).toBeInstanceOf(Promise);
    const result = await pending;
    expect(result.state).toBe("success");
    expect(result.output).toBe("streamed answer");
    expect(model.startCount).toBe(1);

    // The streaming half: events arrive in the loop's order, and the terminal event carries the
    // same result the awaited run returns. Upstream builds the agent inside the request handler
    // (`get_agent()`), and this port's QuickJS executor serves exactly one run, so the stream uses
    // a fresh agent and a fresh executor — the upstream per-request shape, not a workaround.
    const streamModel = new GatedModel({
      label: "stream",
      thought: "The task needs a direct answer.",
      code: 'final_answer("streamed answer");',
      gate,
    });
    const streamAgent = agentFor(streamModel);
    const events: AgentEvent[] = [];
    for await (const event of streamAgent.stream("answer the task again")) events.push(event);
    const types = events.map((event) => event.type);
    const at = (type: AgentEvent["type"]): number => types.indexOf(type);

    expect(types[0]).toBe("run.started");
    expect(types[types.length - 1]).toBe("run.completed");
    expect(types.filter((type) => type === "run.started")).toHaveLength(1);
    expect(types.filter((type) => type === "run.completed")).toHaveLength(1);

    expect(at("step.started")).toBeGreaterThan(at("run.started"));
    expect(at("message.delta")).toBeGreaterThan(at("step.started"));
    expect(at("code.delta")).toBeGreaterThan(at("step.started"));
    expect(at("message.completed")).toBeGreaterThan(at("message.delta"));
    expect(at("usage.updated")).toBeGreaterThan(at("step.started"));
    expect(at("code.completed")).toBeGreaterThan(at("code.delta"));
    expect(at("observation.completed")).toBeGreaterThan(at("code.completed"));
    expect(at("run.completed")).toBeGreaterThan(at("observation.completed"));

    const stepStarts = events.filter((event) => event.type === "step.started");
    expect(stepStarts.map((event) => event.stepIndex)).toEqual([0]);
    const terminal = events.find((event) => event.type === "run.completed");
    if (terminal?.type !== "run.completed") throw new Error("no terminal event");
    expect(terminal.result.output).toBe("streamed answer");
    expect(streamModel.startCount).toBe(1);
    expect(model.startCount).toBe(1);
  });
});
