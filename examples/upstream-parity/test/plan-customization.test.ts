import { describe, expect, it } from "vitest";
import {
  CodeAgent,
  ScriptedExecutor,
  finalAnswerResult,
  type AgentEvent,
} from "@smolagents-ts/core";
import { FOLLOW_UP_TASK, PLAN_APPROVED_TASK, plansOf } from "../src/plan-customization.js";
import { scriptedCodeModel } from "../src/model-scripts.js";

/**
 * The upstream examples/plan_customization/plan_customization.py turns a planning pass into a
 * review point: a step callback pauses after the plan and the user approves, edits or cancels
 * it, then the run continues with the same memory (reset=False).
 *
 * This port has no step callback that can rewrite a plan before the next action, so what is
 * recreated here is the part that maps 1:1: the plan arrives as a PlanningStep and as planning
 * events, the plan text is what the loop recorded, and a second run with { reset: false }
 * continues the same memory. The approve/edit/cancel seam is recorded as a gap in
 * docs/reports/2026-12-04-example-parity.md; cancellation itself maps to AbortSignal.
 */
describe("plan_customization recreation (partial)", () => {
  function build() {
    const model = scriptedCodeModel([
      // Upstream's callback reads this as PlanningStep.plan; here the same model output is
      // stored as the PlanningStep the run records.
      "Thought: I will plan first, then answer.",
      {
        thought: "Answer without another planning pass.",
        code: 'final_answer("first answer");',
      },
      "Thought: The follow-up keeps the plan in memory.",
      {
        thought: "Answer the follow-up.",
        code: 'final_answer("second answer");',
      },
    ]);
    // The subject here is the planning seam, not sandboxing: the real QuickJS executor is
    // exercised by the multiple_tools and text_to_sql recreations, and it serves one run per
    // instance, which the reset:false test below needs to cross. The executor double answers
    // the two final answers by exact code.
    const executor = new ScriptedExecutor({
      results: {
        'final_answer("first answer");': finalAnswerResult("first answer"),
        'final_answer("second answer");': finalAnswerResult("second answer"),
      },
    });
    return new CodeAgent({ model, planningInterval: 1, executor });
  }

  it("records the plan as a typed step and emits planning events", async () => {
    const agent = build();
    const events: AgentEvent[] = [];
    let result;
    for await (const event of agent.stream(PLAN_APPROVED_TASK)) {
      events.push(event);
      if (event.type === "run.completed") result = event.result;
    }
    if (result === undefined) throw new Error("the run did not complete");

    // The transcript's first turn is the plan pass; MockModel answers it verbatim.
    const plan = plansOf(result)[0];
    // The stored plan is upstream's wrapper around the model's reply, so the reply is the part
    // to pin; the wrapper text belongs to the prompt templates and can move with them.
    expect(plan).toContain("I will plan first, then answer.");
    expect(events.map((event) => event.type)).toEqual(
      expect.arrayContaining(["planning.started", "planning.completed", "run.completed"]),
    );
    const completed = events.find((event) => event.type === "planning.completed");
    if (completed === undefined || completed.type !== "planning.completed") {
      throw new Error("no planning.completed event");
    }
    expect(completed.text).toBe(plan);
    expect(result.output).toBe("first answer");
  });

  it("keeps the earlier plan in memory when the next run passes reset: false", async () => {
    const agent = build();
    const first = await agent.run(PLAN_APPROVED_TASK);
    const second = await agent.run(FOLLOW_UP_TASK, { reset: false });

    expect(plansOf(first)).toHaveLength(1);
    expect(plansOf(second).length).toBeGreaterThanOrEqual(2);
    // Upstream reads the same rendered transcript: a planning step renders as "Plan:<text>".
    const rendered = JSON.stringify(second.messages);
    expect(rendered).toContain("Plan:");
    expect(rendered).toContain("I will plan first, then answer.");
    expect(second.output).toBe("second answer");
  });

  it("cancels through the run's AbortSignal, the port's interrupt path", async () => {
    const agent = build();
    const controller = new AbortController();
    controller.abort();
    await expect(
      agent.run(PLAN_APPROVED_TASK, { signal: controller.signal }),
    ).rejects.toMatchObject({
      name: "AgentCancelledError",
    });
  });
});
