import { CodeAgent, ScriptedExecutor, finalAnswerResult } from "@smolagents-ts/core";
import { FOLLOW_UP_TASK, PLAN_APPROVED_TASK, plansOf } from "../src/plan-customization.js";
import { scriptedCodeModel } from "../src/model-scripts.js";
import {
  keyValue,
  note,
  printDivider,
  printHeader,
  printResult,
  printTask,
  runAsScript,
  section,
  streamRun,
} from "./transcript.js";

/**
 * Upstream: examples/plan_customization/plan_customization.py
 *
 * Upstream turns the planning pass into a review point with a step callback: pause after the
 * plan, let the user approve, rewrite or cancel it, then continue with reset=False. This
 * recreation is partial: the plan is a visible typed step and events, continuation keeps the
 * plan in memory, and cancellation is an AbortSignal — but there is no seam that rewrites a
 * plan before the next action.
 */

function build(): CodeAgent {
  return new CodeAgent({
    model: scriptedCodeModel([
      "Thought: I will plan first, then answer.",
      { thought: "Answer without another planning pass.", code: 'final_answer("first answer");' },
      "Thought: The follow-up keeps the plan in memory.",
      { thought: "Answer the follow-up.", code: 'final_answer("second answer");' },
    ]),
    planningInterval: 1,
    // The subject is the planning seam, not sandboxing: a ScriptedExecutor can answer two runs
    // because the QuickJS executor is documented as one-run-only. The executor's behaviour is
    // shown by examples 1, 2 and 8.
    executor: new ScriptedExecutor({
      results: {
        'final_answer("first answer");': finalAnswerResult("first answer"),
        'final_answer("second answer");': finalAnswerResult("second answer"),
      },
    }),
  });
}

export async function main(): Promise<void> {
  printHeader({
    index: 9,
    total: 9,
    slug: "plan-customization",
    upstream: "examples/plan_customization/plan_customization.py",
    shows:
      "The planning pass becomes a typed step: the plan is recorded, planning events are " +
      "emitted, { reset: false } continues the same memory, and an aborted signal cancels the " +
      "run before it starts. Caveat: the review-and-edit seam upstream offers is missing here.",
    substitutes:
      "Scripted model and executor double, because the example needs two runs on one agent. " +
      "The planning pass itself is the real loop's; only the plan text is scripted.",
  });

  printTask(PLAN_APPROVED_TASK);

  section("a run with planning enabled");
  {
    const agent = build();
    const { result, events } = await streamRun(agent, PLAN_APPROVED_TASK);
    printResult(result);
    const plan = plansOf(result)[0];
    keyValue("plan recorded", plan?.includes("I will plan first, then answer."));
    keyValue(
      "planning events",
      events.filter((event) => event.type.startsWith("planning")).map((event) => event.type),
    );
    note(
      "The planning step and planning.completed event carry the same text; that is the half " +
        "of upstream's hook this port exposes today.",
    );
  }

  section("continuation: the plan stays in memory with { reset: false }");
  {
    const agent = build();
    const first = await agent.run(PLAN_APPROVED_TASK);
    const second = await agent.run(FOLLOW_UP_TASK, { reset: false });
    keyValue("plans in the first run", plansOf(first).length);
    keyValue("plans in the continued run", plansOf(second).length);
    keyValue(
      "continued transcript carries the plan",
      JSON.stringify(second.messages).includes("Plan:"),
    );
    keyValue("second answer", second.output);
  }

  section("cancellation through the run's AbortSignal");
  {
    const agent = build();
    const controller = new AbortController();
    controller.abort();
    try {
      await agent.run(PLAN_APPROVED_TASK, { signal: controller.signal });
      keyValue("cancelled run", "unexpectedly completed");
    } catch (error) {
      keyValue("cancelled run", (error as Error).name + ": " + (error as Error).message);
      note(
        "On this port, interruption is the run signal; upstream's user-editable plan callback has no counterpart yet.",
      );
    }
  }

  printDivider();
}

runAsScript(import.meta.url, main);
