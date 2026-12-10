/**
 * Condensation policy resolution, whole-step selection and local summaries. Split out of the
 * agent loop so validation and the deterministic digest can be tested without building an agent.
 * Internal: nothing here is re-exported from the package barrel.
 */
import type {
  CondensationArchiveEntry,
  CondensationOptions,
  CondensationSummary,
  CondensationSummaryOptions,
  CondensationTriggerOptions,
} from "./agent-options.js";
import type { ChatMessage, TokenUsage } from "../types.js";
import type { ModelCapabilities } from "../model.js";
import type { AnyAgentStep } from "../memory/steps.js";

/** The local checkpoint prompt a model summary starts from; a policy may override it. */
export const DEFAULT_CONDENSATION_SUMMARY_TEMPLATE = [
  "You summarize earlier steps of an agent run so it can continue without them.",
  "Keep every fact, identifier, number, path, decision, error and result needed later.",
  "Do not invent anything. Reply with the summary only.",
  "",
  "Earlier steps ({{count}}):",
  "{{steps}}",
].join("\n");

/** The policy after validation and defaulting. One object, resolved once at construction. */
export interface ResolvedCondensation {
  readonly softLimit: number;
  readonly hardLimit: number;
  readonly keepRecent: number;
  readonly tailTokens: number | undefined;
  readonly estimate: ((messages: readonly ChatMessage[]) => number) | undefined;
  readonly summarize:
    | ((
        forgotten: readonly AnyAgentStep[],
        transcript: readonly ChatMessage[],
      ) => CondensationSummary | Promise<CondensationSummary>)
    | undefined;
  readonly summaryKind: "legacy" | "deterministic" | "model";
  readonly fallbackKind: "count" | "checkpoint";
  readonly maxOutputTokens: number;
  readonly template: string;
  readonly maxStepChars: number;
  readonly maxCompactionsPerRun: number;
  readonly minStepsBetween: number;
  readonly minRemainingSteps: number;
  readonly payoff: "none" | "token" | "cost";
  readonly payoffRatio: number;
  readonly archive: ((entry: CondensationArchiveEntry) => void | Promise<void>) | undefined;
}

function positiveInteger(value: number | undefined, field: string, fallback: number): number {
  if (value === undefined) return fallback;
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError("Condensation " + field + " must be a positive safe integer.");
  }
  return value;
}

function nonNegativeInteger(value: number | undefined, field: string, fallback: number): number {
  if (value === undefined) return fallback;
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError("Condensation " + field + " must be a non-negative safe integer.");
  }
  return value;
}

function ratio(value: number | undefined, field: string): number | undefined {
  if (value === undefined) return undefined;
  if (!Number.isFinite(value) || value <= 0 || value > 1) {
    throw new RangeError("Condensation " + field + " must be greater than 0 and at most 1.");
  }
  return value;
}

function resolveTrigger(
  options: CondensationOptions,
  capabilities: ModelCapabilities,
): { softLimit: number; hardLimit: number } {
  const trigger: CondensationTriggerOptions = options.trigger ?? {};
  const softRatio = ratio(trigger.softRatio, "trigger.softRatio");
  const hardRatio = ratio(trigger.hardRatio, "trigger.hardRatio");
  if (softRatio !== undefined && hardRatio !== undefined && softRatio > hardRatio) {
    throw new RangeError("Condensation trigger.softRatio must not exceed trigger.hardRatio.");
  }
  const window = trigger.windowTokens ?? capabilities.contextWindow;
  if (trigger.windowTokens !== undefined) {
    if (!Number.isSafeInteger(trigger.windowTokens) || trigger.windowTokens <= 0) {
      throw new RangeError("Condensation trigger.windowTokens must be a positive safe integer.");
    }
  }
  if ((softRatio !== undefined || hardRatio !== undefined) && window === undefined) {
    throw new RangeError(
      "Condensation ratio triggers need a context window: declare model.capabilities.contextWindow or set trigger.windowTokens.",
    );
  }
  const reserve = nonNegativeInteger(trigger.reserveOutputTokens, "trigger.reserveOutputTokens", 0);
  const usable = window === undefined ? undefined : window - reserve;
  if (usable !== undefined && usable <= 0) {
    throw new RangeError(
      "Condensation trigger.reserveOutputTokens leaves no usable context window.",
    );
  }

  const softCandidates: number[] = [];
  if (options.softLimit !== undefined) {
    softCandidates.push(positiveInteger(options.softLimit, "softLimit", 0));
  }
  if (trigger.softLimitTokens !== undefined) {
    softCandidates.push(positiveInteger(trigger.softLimitTokens, "trigger.softLimitTokens", 0));
  }
  if (softRatio !== undefined && usable !== undefined) {
    softCandidates.push(Math.max(1, Math.floor(usable * softRatio)));
  }
  const hardCandidates: number[] = [];
  if (options.hardLimit !== undefined) {
    hardCandidates.push(positiveInteger(options.hardLimit, "hardLimit", 0));
  }
  if (trigger.hardLimitTokens !== undefined) {
    hardCandidates.push(positiveInteger(trigger.hardLimitTokens, "trigger.hardLimitTokens", 0));
  }
  if (hardRatio !== undefined && usable !== undefined) {
    hardCandidates.push(Math.max(1, Math.floor(usable * hardRatio)));
  }

  if (softCandidates.length === 0 && hardCandidates.length === 0) {
    throw new RangeError(
      "Condensation needs a trigger: set softLimit/hardLimit, or trigger.softLimitTokens/trigger.hardLimitTokens, or trigger ratios with a window.",
    );
  }
  // A policy may state only the hard line; then every due condensation is hard. A policy may
  // state only the soft line; then no line ever makes a call unsafe, and the trigger is soft.
  const softLimit =
    softCandidates.length === 0 ? Math.min(...hardCandidates) : Math.min(...softCandidates);
  const hardLimit =
    hardCandidates.length === 0 ? Number.POSITIVE_INFINITY : Math.min(...hardCandidates);
  if (!Number.isFinite(softLimit)) {
    throw new RangeError("Condensation resolved to a non-finite soft limit.");
  }
  return { softLimit, hardLimit };
}

/** Resolve and validate a policy once, at agent construction. Throws RangeError on bad input. */
export function resolveCondensation(
  options: CondensationOptions,
  capabilities: ModelCapabilities,
): ResolvedCondensation {
  const { softLimit, hardLimit } = resolveTrigger(options, capabilities);
  const { keepRecent, tailTokens } = resolveRetain(options);
  const trigger = options.trigger ?? {};
  const summary = options.summary ?? {};
  const economics = options.economics ?? {};
  const legacyShape =
    options.trigger === undefined &&
    options.retain === undefined &&
    options.summary === undefined &&
    options.economics === undefined &&
    options.archive === undefined;
  if (summary.kind !== undefined && summary.kind !== "deterministic" && summary.kind !== "model") {
    throw new RangeError('Condensation summary.kind must be "deterministic" or "model".');
  }
  if (options.summarize !== undefined && summary.kind === "model") {
    throw new RangeError(
      'Condensation cannot set both summarize and summary.kind: "model"; the model summary is the built-in one.',
    );
  }
  if (options.archive !== undefined && typeof options.archive !== "function") {
    throw new RangeError("Condensation archive must be a function.");
  }
  if (options.summarize !== undefined && typeof options.summarize !== "function") {
    throw new RangeError("Condensation summarize must be a function.");
  }
  if (options.estimate !== undefined && typeof options.estimate !== "function") {
    throw new RangeError("Condensation estimate must be a function.");
  }
  const template = summary.template ?? DEFAULT_CONDENSATION_SUMMARY_TEMPLATE;
  if (summary.template !== undefined && !template.includes("{{steps}}")) {
    throw new RangeError("Condensation summary.template must contain the {{steps}} placeholder.");
  }
  const payoff = economics.payoff ?? "token";
  if (payoff !== "none" && payoff !== "token" && payoff !== "cost") {
    throw new RangeError('Condensation economics.payoff must be "none", "token" or "cost".');
  }
  const payoffRatio = economics.payoffRatio ?? 2;
  if (!Number.isFinite(payoffRatio) || payoffRatio <= 0) {
    throw new RangeError("Condensation economics.payoffRatio must be a positive finite number.");
  }
  const summaryKind =
    options.summarize !== undefined
      ? "legacy"
      : summary.kind === "model"
        ? "model"
        : legacyShape
          ? "legacy"
          : "deterministic";
  return {
    softLimit,
    hardLimit,
    keepRecent,
    tailTokens,
    estimate: options.estimate,
    summarize: options.summarize,
    summaryKind,
    fallbackKind: legacyShape ? "count" : "checkpoint",
    maxOutputTokens: positiveInteger(summary.maxOutputTokens, "summary.maxOutputTokens", 512),
    template,
    maxStepChars: positiveInteger(summary.maxStepChars, "summary.maxStepChars", 400),
    maxCompactionsPerRun: positiveInteger(
      economics.maxCompactionsPerRun,
      "economics.maxCompactionsPerRun",
      8,
    ),
    minStepsBetween: nonNegativeInteger(economics.minStepsBetween, "economics.minStepsBetween", 1),
    minRemainingSteps: nonNegativeInteger(
      economics.minRemainingSteps,
      "economics.minRemainingSteps",
      0,
    ),
    payoff,
    payoffRatio,
    archive: options.archive,
  };
}

function resolveRetain(options: CondensationOptions): {
  keepRecent: number;
  tailTokens: number | undefined;
} {
  const retain = options.retain ?? {};
  const keepRecent = nonNegativeInteger(
    retain.keepRecentSteps ?? options.keepRecent,
    "retain.keepRecentSteps",
    4,
  );
  const tailTokens =
    retain.tailTokens === undefined
      ? undefined
      : positiveInteger(retain.tailTokens, "retain.tailTokens", 0);
  return { keepRecent, tailTokens };
}

/**
 * Choose the whole steps to hide. The newest `keepRecent` candidates are protected; with
 * `tailTokens`, the protected window grows towards whole older steps until its estimated size
 * reaches the floor. Only whole action and planning steps are ever candidates.
 */
export function selectForgettable(
  candidates: readonly AnyAgentStep[],
  keepRecent: number,
  tailTokens: number | undefined,
  estimate: (messages: readonly ChatMessage[]) => number,
  render: (omit: ReadonlySet<string>) => ChatMessage[],
): AnyAgentStep[] {
  const protectedCount = Math.min(keepRecent, candidates.length);
  const baseForgettable = candidates.length - protectedCount;
  if (tailTokens === undefined || baseForgettable === 0) {
    return candidates.slice(0, baseForgettable);
  }
  const allIds = new Set(candidates.map((step) => step.id));
  const emptySize = estimate(render(allIds));
  const contribution = (id: string): number => {
    const omit = new Set(allIds);
    omit.delete(id);
    return Math.max(0, estimate(render(omit)) - emptySize);
  };
  let kept = 0;
  for (let index = candidates.length - protectedCount; index < candidates.length; index += 1) {
    const step = candidates[index];
    if (step !== undefined) kept += contribution(step.id);
  }
  let keep = protectedCount;
  while (kept < tailTokens && keep < candidates.length) {
    const step = candidates[candidates.length - keep - 1];
    if (step === undefined) break;
    kept += contribution(step.id);
    keep += 1;
  }
  return candidates.slice(0, candidates.length - keep);
}

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, Math.max(0, max - 1)) + "…";
}

/** A compact, local digest of what the forgotten steps carried. No model call, no spend. */
export function checkpointSummary(steps: readonly AnyAgentStep[], maxStepChars: number): string {
  const lines = [
    "Condensed " + String(steps.length) + " earlier step" + (steps.length === 1 ? "" : "s") + ".",
  ];
  for (const [index, step] of steps.entries()) {
    const label = String(index + 1) + ". " + step.kind;
    if (step.kind === "action") {
      const calls =
        step.toolCalls.length === 0
          ? ""
          : " calls: " +
            JSON.stringify(
              step.toolCalls.map((call) => ({
                name: call.name,
                arguments: call.arguments,
                ...(call.error === undefined ? {} : { error: call.error }),
                ...(call.result === undefined ? {} : { result: call.result }),
              })),
            );
      const observation = step.observations === null ? "" : " observation: " + step.observations;
      lines.push(clip(label + calls + observation, maxStepChars));
    } else if (step.kind === "planning") {
      lines.push(clip(label + ": " + step.plan, maxStepChars));
    } else {
      lines.push(clip(label, maxStepChars));
    }
  }
  return lines.join("\n");
}

/** The count-only summary the 0.3.0 default used; kept for a legacy policy's fallback. */
export function countSummary(count: number): string {
  return "Condensed " + String(count) + " earlier step" + (count === 1 ? "" : "s") + ".";
}

/** Fill the summary prompt's placeholders. */
export function renderSummaryPrompt(template: string, digest: string, count: number): string {
  return template.split("{{steps}}").join(digest).split("{{count}}").join(String(count));
}

/** Normalize the two summary result shapes. */
export function normalizeSummary(result: CondensationSummary): {
  text: string;
  usage: TokenUsage | undefined;
} {
  if (typeof result === "string") return { text: result, usage: undefined };
  if (typeof result !== "object" || result === null || typeof result.text !== "string") {
    throw new RangeError("A condensation summary must be a string or { text, usage? }.");
  }
  return { text: result.text, usage: result.usage };
}
