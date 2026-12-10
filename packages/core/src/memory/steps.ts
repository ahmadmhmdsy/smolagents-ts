import type { AgentErrorInfo } from "../errors.js";
import type { MediaRef, TaskPart, Timing, TokenUsage, ToolCall } from "../types.js";

export type AgentStepKind =
  "task" | "system_prompt" | "planning" | "action" | "message" | "condensation" | "final_answer";

/**
 * One unit of agent memory. Ported from upstream smolagents memory.py, with the
 * pydantic models replaced by plain classes.
 */
export abstract class AgentStep {
  abstract readonly kind: AgentStepKind;
  readonly id: string;
  readonly createdAt: number;
  timing: Timing | undefined = undefined;
  tokenUsage: TokenUsage | undefined = undefined;

  protected constructor() {
    // crypto.randomUUID is available in Node, Bun, Deno and Workers. In browsers it is
    // secure-context only (HTTPS or localhost), which every real deployment satisfies.
    this.id = crypto.randomUUID();
    this.createdAt = Date.now();
  }
}

export class TaskStep extends AgentStep {
  override readonly kind = "task";
  readonly task: string;
  /** The task in order, set only when it carries media. It holds references and never bytes. */
  readonly parts: readonly TaskPart[] | undefined;

  constructor(task: string, parts?: readonly TaskPart[]) {
    super();
    this.task = task;
    this.parts = parts;
  }

  /** The media the task names. */
  get attachments(): readonly MediaRef[] {
    return taskAttachments(this.parts);
  }
}

/** The media a task's parts name, in order. */
export function taskAttachments(parts: readonly TaskPart[] | undefined): readonly MediaRef[] {
  return parts?.flatMap((part) => (part.type === "ref" ? [part.ref] : [])) ?? [];
}

export class SystemPromptStep extends AgentStep {
  override readonly kind = "system_prompt";
  readonly systemPrompt: string;

  constructor(systemPrompt: string) {
    super();
    this.systemPrompt = systemPrompt;
  }
}

export class PlanningStep extends AgentStep {
  override readonly kind = "planning";
  readonly plan: string;
  hasError = false;

  constructor(plan: string) {
    super();
    this.plan = plan;
  }
}

export class ActionStep extends AgentStep {
  override readonly kind = "action";
  /** The raw text the model produced, if any. */
  modelOutput: string | null;
  /** The code the model asked to run, if it asked to run any. */
  codeAction: string | null = null;
  toolCalls: ToolCall[] = [];
  /** The media this step's tools returned, shown to the model in a user turn after it. */
  attachments: readonly MediaRef[] = [];
  /** Everything the executor printed. */
  observations: string | null = null;
  error: AgentErrorInfo | undefined = undefined;
  isFinalAnswer = false;

  constructor(modelOutput: string | null = null) {
    super();
    this.modelOutput = modelOutput;
  }
}

/**
 * A message another party sent to the run, delivered at a step boundary. It renders as an ordinary
 * user turn prefixed with its sender, so the model sees it where it arrived in the transcript.
 */
export class MessageStep extends AgentStep {
  override readonly kind = "message";
  readonly from: string;
  readonly text: string;

  constructor(from: string, text: string) {
    super();
    this.from = from;
    this.text = text;
  }
}

/**
 * A condensation: the record of what an earlier projection hid from the model. The forgotten
 * steps stay in memory — this step names their ids — so the loss is a fact a reader can audit,
 * and the projection at read time is what turns it into a summary turn.
 */
export class CondensationStep extends AgentStep {
  override readonly kind = "condensation";
  readonly summary: string;
  readonly forgotten: readonly string[];
  readonly trigger: "soft" | "hard";
  /** The estimated transcript size before this projection was added, when the loop measured it. */
  estimatedBefore: number | undefined = undefined;
  /** The estimated transcript size after it, so the event and result can prove what it saved. */
  estimatedAfter: number | undefined = undefined;
  /**
   * Whether the summary's spend is known. True with reported usage or a local zero-spend summary;
   * false for a caller's summarizer that returned no usage, where zero would be a lie.
   */
  usageReported: boolean | undefined = undefined;

  constructor(summary: string, forgotten: readonly string[], trigger: "soft" | "hard") {
    super();
    this.summary = summary;
    this.forgotten = forgotten;
    this.trigger = trigger;
  }
}

export class FinalAnswerStep extends AgentStep {
  override readonly kind = "final_answer";
  readonly output: unknown;

  constructor(output: unknown) {
    super();
    this.output = output;
  }
}

export type AnyAgentStep =
  | TaskStep
  | SystemPromptStep
  | PlanningStep
  | ActionStep
  | MessageStep
  | CondensationStep
  | FinalAnswerStep;

/** The fields every step carries, as they appear in a checkpoint. */
interface StepMetaJSON {
  readonly id: string;
  readonly createdAt: number;
  readonly timing?: Timing;
  readonly tokenUsage?: TokenUsage;
}

/**
 * A step as a plain, JSON-safe object — the checkpoint form a store round-trips. Mirrors
 * upstream's pydantic `step.dict()`, kind and every field of the step included.
 */
export type StepJSON =
  | (StepMetaJSON & {
      readonly kind: "task";
      readonly task: string;
      readonly parts?: readonly TaskPart[];
    })
  | (StepMetaJSON & { readonly kind: "system_prompt"; readonly systemPrompt: string })
  | (StepMetaJSON & {
      readonly kind: "planning";
      readonly plan: string;
      readonly hasError: boolean;
    })
  | (StepMetaJSON & {
      readonly kind: "action";
      readonly modelOutput: string | null;
      readonly codeAction: string | null;
      readonly toolCalls: readonly ToolCall[];
      readonly attachments?: readonly MediaRef[];
      readonly observations: string | null;
      readonly error?: AgentErrorInfo;
      readonly isFinalAnswer: boolean;
    })
  | (StepMetaJSON & { readonly kind: "message"; readonly from: string; readonly text: string })
  | (StepMetaJSON & {
      readonly kind: "condensation";
      readonly summary: string;
      readonly forgotten: readonly string[];
      readonly trigger: "soft" | "hard";
      readonly estimatedBefore?: number;
      readonly estimatedAfter?: number;
      readonly usageReported?: boolean;
    })
  | (StepMetaJSON & { readonly kind: "final_answer"; readonly output: unknown });

function stepMeta(step: AgentStep): StepMetaJSON {
  return {
    id: step.id,
    createdAt: step.createdAt,
    ...(step.timing === undefined ? {} : { timing: step.timing }),
    ...(step.tokenUsage === undefined ? {} : { tokenUsage: step.tokenUsage }),
  };
}

/** Serialise a step to the checkpoint form. */
export function stepToJSON(step: AnyAgentStep): StepJSON {
  const meta = stepMeta(step);
  switch (step.kind) {
    case "task":
      return {
        ...meta,
        kind: "task",
        task: step.task,
        ...(step.parts === undefined ? {} : { parts: step.parts }),
      };
    case "system_prompt":
      return { ...meta, kind: "system_prompt", systemPrompt: step.systemPrompt };
    case "planning":
      return { ...meta, kind: "planning", plan: step.plan, hasError: step.hasError };
    case "action":
      return {
        ...meta,
        kind: "action",
        modelOutput: step.modelOutput,
        codeAction: step.codeAction,
        toolCalls: step.toolCalls,
        ...(step.attachments.length === 0 ? {} : { attachments: step.attachments }),
        observations: step.observations,
        ...(step.error === undefined ? {} : { error: step.error }),
        isFinalAnswer: step.isFinalAnswer,
      };
    case "message":
      return { ...meta, kind: "message", from: step.from, text: step.text };
    case "condensation":
      return {
        ...meta,
        kind: "condensation",
        summary: step.summary,
        forgotten: step.forgotten,
        trigger: step.trigger,
        ...(step.estimatedBefore === undefined ? {} : { estimatedBefore: step.estimatedBefore }),
        ...(step.estimatedAfter === undefined ? {} : { estimatedAfter: step.estimatedAfter }),
        ...(step.usageReported === undefined ? {} : { usageReported: step.usageReported }),
      };
    case "final_answer":
      return { ...meta, kind: "final_answer", output: step.output };
  }
}

/** Rebuild a step from its checkpoint form, identity and timing included. */
export function stepFromJSON(json: StepJSON): AnyAgentStep {
  const step = constructStep(json);
  // id and createdAt are readonly on the class but restored verbatim, so a resumed run keeps
  // the step identity a store keyed on it.
  Object.assign(step, {
    id: json.id,
    createdAt: json.createdAt,
    timing: json.timing,
    tokenUsage: json.tokenUsage,
  });
  return step;
}

function constructStep(json: StepJSON): AnyAgentStep {
  switch (json.kind) {
    case "task":
      return new TaskStep(json.task, json.parts);
    case "system_prompt":
      return new SystemPromptStep(json.systemPrompt);
    case "planning": {
      const step = new PlanningStep(json.plan);
      step.hasError = json.hasError;
      return step;
    }
    case "action": {
      const step = new ActionStep(json.modelOutput);
      step.codeAction = json.codeAction;
      step.toolCalls = [...json.toolCalls];
      step.attachments = json.attachments ?? [];
      step.observations = json.observations;
      step.error = json.error;
      step.isFinalAnswer = json.isFinalAnswer;
      return step;
    }
    case "message":
      return new MessageStep(json.from, json.text);
    case "condensation": {
      const step = new CondensationStep(json.summary, json.forgotten, json.trigger);
      step.estimatedBefore = json.estimatedBefore;
      step.estimatedAfter = json.estimatedAfter;
      step.usageReported = json.usageReported;
      return step;
    }
    case "final_answer":
      return new FinalAnswerStep(json.output);
  }
}
