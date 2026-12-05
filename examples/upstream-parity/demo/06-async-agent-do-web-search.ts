import { CodeAgent, type AgentEvent } from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import { GatedModel, StartGate } from "../src/async-agent-do-web-search.js";
import {
  keyValue,
  printDivider,
  printHeader,
  printTask,
  runAsScript,
  section,
} from "./transcript.js";

/**
 * Upstream: examples/async_agent/main.py
 *
 * A Starlette handler hands a synchronous agent run to a worker thread and awaits it. This
 * port's run is already async, so what remains to demonstrate is the contract the handler
 * depends on: a run is awaitable, two runs can be in flight at once, and a run's event stream
 * arrives in order.
 */

function agentFor(model: GatedModel): CodeAgent {
  return new CodeAgent({ model, tools: [], executor: new QuickJSExecutor() });
}

export async function main(): Promise<void> {
  printHeader({
    index: 6,
    total: 9,
    slug: "async-agent-do-web-search",
    upstream: "examples/async_agent/main.py",
    shows:
      "Two agents run concurrently: both enter their model call before either returns, then " +
      "both settle. A second part streams one run and shows the event order; the run is " +
      "awaitable, which is the whole point of the upstream endpoint.",
    substitutes:
      "There is no Starlette server and no worker-thread hand-off: this port's run() returns " +
      "a promise already. A gate, not a clock, proves the two runs are in flight together, " +
      "so the fact is deterministic.",
  });

  printTask("Answer the first task and the second task at the same time.");

  section("two concurrent runs: both in flight before either settles");
  {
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

    await gate.whenBothStarted();
    keyValue("model calls started", gate.starts);
    keyValue("run A settled", settledA);
    keyValue("run B settled", settledB);
    console.log("  Both loops are parked inside their model call; nothing has returned yet.");

    gate.open();
    const [resultA, resultB] = await Promise.all([runA, runB]);
    keyValue("run A answer", resultA.output);
    keyValue("run B answer", resultB.output);
    keyValue(
      "each model saw its own task",
      JSON.stringify(modelA.calls[0]).includes("first task") &&
        JSON.stringify(modelB.calls[0]).includes("second task"),
    );
  }

  section("await and stream");
  {
    const gate = new StartGate(1);
    gate.open();
    const model = new GatedModel({
      label: "single",
      thought: "The task needs a direct answer.",
      code: 'final_answer("streamed answer");',
      gate,
    });
    const agent = agentFor(model);

    const pending = agent.run("answer the task");
    keyValue("run() returns", pending instanceof Promise ? "a Promise" : typeof pending);
    const result = await pending;
    keyValue("awaited answer", result.output);

    const streamGate = new StartGate(1);
    streamGate.open();
    const streamModel = new GatedModel({
      label: "stream",
      thought: "The task needs a direct answer.",
      code: 'final_answer("streamed answer");',
      gate: streamGate,
    });
    const streamAgent = agentFor(streamModel);
    const events: AgentEvent[] = [];
    for await (const event of streamAgent.stream("answer the task again")) events.push(event);
    keyValue("event count", events.length);
    keyValue("event order", events.map((event) => event.type).join(" → "));
    const terminal = events.find((event) => event.type === "run.completed");
    keyValue(
      "terminal answer",
      terminal?.type === "run.completed" ? terminal.result.output : "(none)",
    );
  }

  printDivider();
}

runAsScript(import.meta.url, main);
