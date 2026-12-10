import type { AnyAgentStep } from "../memory/steps.js";
import type { PendingApproval } from "../session/run-record.js";
import type { ChatMessage, Timing, TokenUsage } from "../types.js";
import type { RunBudget } from "../session/budget.js";
import type { RunCost } from "../monitoring/pricing.js";
import type { TransferSignal } from "./transfer.js";

/**
 * How a run that returned ended. A ceiling that stops a run does not return a result: `.run()`
 * throws (decision 0027), so the state has no "max_steps_reached" value to advertise.
 */
export type RunState = "success" | "waiting";

/** What condensation spent and how much it hid, so the summary's cost is never invisible. */
export interface RunCondensations {
  /** Condensations this run's memory holds, resumed history included. */
  readonly count: number;
  /** Input and output tokens the summary turns reported. Zero-token local summaries add none. */
  readonly usage: TokenUsage;
  /**
   * True when at least one summary's spend is unknown (a caller's summarizer reported none).
   * Then `cost` is absent and `costBasis` is "unknown"; an unknown spend is never a zero.
   */
  readonly usageUnknown: boolean;
  /** What those tokens cost, when every summary reported usage and the table prices the model. */
  readonly cost?: RunCost;
  /** Whether `cost` rests on a price row; "unknown" is never a zero cost. */
  readonly costBasis: "table" | "unknown";
}

export interface RunResult<TOut = unknown> {
  readonly output: TOut;
  readonly steps: readonly AnyAgentStep[];
  readonly messages: readonly ChatMessage[];
  readonly tokenUsage: TokenUsage;
  readonly timing: Timing;
  readonly state: RunState;
  readonly runId: string;
  /** What the run was allowed to spend and what it spent. Absent only on a result built by hand. */
  readonly budget?: Readonly<RunBudget>;
  /** The request the run parked on, when `state` is `waiting`. */
  readonly pending?: PendingApproval;
  /** The declared target the run handed the conversation to, when it ended in a transfer. */
  readonly transfer?: TransferSignal;
  /** What the run cost, when the price table prices its model. Absent on an unknown price. */
  readonly cost?: RunCost;
  /** Whether the number above rests on a price row; "unknown" is never a zero cost. Absent only on a result built by hand. */
  readonly costBasis?: "table" | "unknown";
  /** Condensation's count and spend. Absent when the run condensed nothing. */
  readonly condensations?: RunCondensations;
}

export interface MakeRunResultInput<TOut> {
  runId: string;
  output: TOut;
  steps: readonly AnyAgentStep[];
  messages?: readonly ChatMessage[];
  start: number;
  end: number;
  tokenUsage: TokenUsage;
  state?: RunState;
  budget?: Readonly<RunBudget>;
  pending?: PendingApproval;
  transfer?: TransferSignal;
  cost?: RunCost;
  condensations?: RunCondensations;
}

export function makeRunResult<TOut>(input: MakeRunResultInput<TOut>): RunResult<TOut> {
  return {
    output: input.output,
    steps: [...input.steps],
    messages: [...(input.messages ?? [])],
    tokenUsage: input.tokenUsage,
    timing: { start: input.start, end: input.end, durationMs: input.end - input.start },
    state: input.state ?? "success",
    runId: input.runId,
    ...(input.budget === undefined ? {} : { budget: { ...input.budget } }),
    ...(input.pending === undefined ? {} : { pending: input.pending }),
    ...(input.transfer === undefined ? {} : { transfer: { ...input.transfer } }),
    ...(input.cost === undefined ? {} : { cost: input.cost }),
    costBasis: input.cost === undefined ? "unknown" : "table",
    ...(input.condensations === undefined ? {} : { condensations: input.condensations }),
  };
}
