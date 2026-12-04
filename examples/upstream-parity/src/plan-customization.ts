import type { AnyAgentStep, RunResult } from "@smolagents-ts/core";

/**
 * A partial recreation of examples/plan_customization/plan_customization.py.
 *
 * Upstream's example hangs on a `step_callbacks={PlanningStep: ...}` hook: it pauses the run
 * after the plan, lets the user approve, rewrite or cancel it, then continues with the same
 * memory. This port exposes the plan as a typed step and the planning pass as events, and a
 * caller can continue memory with `run(task, { reset: false })`; it does not expose a
 * per-step callback that can rewrite a plan before the next action. The recreation therefore
 * shows what exists (a visible, cadencced plan; continuation without reset; cancellation
 * through the run's AbortSignal) and the report records the review-and-edit seam as a gap.
 */

/** The plan text a run produced, oldest first. Upstream reads `memory_step.plan`. */
export function plansOf(result: RunResult): readonly string[] {
  return result.steps.flatMap((step: AnyAgentStep) =>
    step.kind === "planning" && "plan" in step ? [String(step.plan)] : [],
  );
}

/** The transcript the example's user would approve: one plan pass, then one action. */
export const PLAN_APPROVED_TASK =
  "Summarise the three most significant AI developments of 2024, with sources.";

/** The follow-up the example runs with upstream's `reset=False`: the plan stays in memory. */
export const FOLLOW_UP_TASK = "Now add one more development and keep the earlier three.";
