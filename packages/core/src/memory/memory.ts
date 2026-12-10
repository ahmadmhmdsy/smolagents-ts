import type {
  AudioPart,
  ChatMessage,
  ContentPart,
  ImagePart,
  MediaRef,
  MessageContent,
} from "../types.js";
import {
  stepFromJSON,
  stepToJSON,
  type ActionStep,
  type AnyAgentStep,
  type CondensationStep,
  type FinalAnswerStep,
  type StepJSON,
  type SystemPromptStep,
  type TaskStep,
} from "./steps.js";

export interface ToMessagesOptions {
  /** Read media as its placeholder, for a transcript that leaves the run and must hold no bytes. */
  mediaAsText?: boolean;
  /** Overrides the stored system prompt, for callers that render it themselves. */
  systemPrompt?: string;
  /**
   * The shape an executed action takes. "observation" is the turn both agents shared
   * before: the model output, then the Observation. "tool-messages" is what a
   * tool-calling provider expects: one assistant turn carrying tool_calls, then one
   * role "tool" message per result.
   */
  toolResults?: "observation" | "tool-messages";
  /**
   * The bounded view the planning lane's update plan reads (decision 0028): the system prompt and
   * earlier plans render nothing, an action renders its tool calls and observations but not the
   * model output, and the task and the condensation summaries stay.
   */
  summaryMode?: boolean;
  /**
   * Steps left out of this projection, as size accounting renders candidate tails. The stored
   * steps are untouched; only this one read omits them.
   */
  omitSteps?: ReadonlySet<string>;
}

/**
 * The agent's memory: an ordered list of typed steps, plus the views derived from it.
 * Ported from upstream smolagents memory.py.
 */
export class AgentMemory {
  private readonly items: AnyAgentStep[] = [];
  /**
   * The bytes behind the references steps hold, by ref id. Filled once before a run's first
   * request, so the transcript stays synchronous. Never part of a checkpoint.
   */
  readonly media = new Map<string, ImagePart | AudioPart>();

  /**
   * A frozen snapshot, rebuilt on access, so callers can never mutate memory through it.
   * A run holds only a handful of steps, so the copy is cheap and the guarantee is real.
   */
  get steps(): readonly AnyAgentStep[] {
    return Object.freeze([...this.items]);
  }

  addStep(step: AnyAgentStep): void {
    this.items.push(step);
  }

  /** The steps as plain objects — the checkpoint a store persists and reads back. */
  toJSON(): StepJSON[] {
    return this.items.map((step) => stepToJSON(step));
  }

  /** Replace the memory with steps read back from a checkpoint. */
  restore(steps: readonly StepJSON[]): void {
    this.items.length = 0;
    for (const step of steps) this.items.push(stepFromJSON(step));
  }

  reset(): void {
    this.items.length = 0;
    this.media.clear();
  }

  get systemPrompt(): string | undefined {
    return this.items.find((s): s is SystemPromptStep => s.kind === "system_prompt")?.systemPrompt;
  }

  get task(): string | undefined {
    return this.items.find((s): s is TaskStep => s.kind === "task")?.task;
  }

  /** The first task's media, for a message that restates the task in its own words. */
  get taskMedia(): readonly (ImagePart | AudioPart)[] {
    const task = this.items.find((s): s is TaskStep => s.kind === "task");
    return (task?.attachments ?? []).flatMap((ref) => this.media.get(ref.id) ?? []);
  }

  /** A task as a request carries it. A reference with no bytes behind it reads as a placeholder. */
  private taskContent(step: TaskStep, mediaAsText: boolean): MessageContent {
    if (step.parts === undefined) return step.task;
    return step.parts.map((part) =>
      part.type === "text" ? part : this.refContent(part.ref, mediaAsText),
    );
  }

  private refContent({ id, mediaType, alt }: MediaRef, mediaAsText: boolean): ContentPart {
    const kind = mediaType.split("/")[0] ?? "media";
    const held = mediaAsText ? undefined : this.media.get(id);
    return held ?? { type: "text", text: "[" + kind + ": " + (alt ?? id) + "]" };
  }

  /** The turn that shows a step's tool media. A provider takes media in a user turn only. */
  private attachmentTurn(step: ActionStep, mediaAsText: boolean): ChatMessage[] {
    if (step.attachments.length === 0) return [];
    const parts = step.attachments.map((ref) => this.refContent(ref, mediaAsText));
    return [
      { role: "user", content: [{ type: "text", text: "Attached by the tools above:" }, ...parts] },
    ];
  }

  get finalAnswerStep(): FinalAnswerStep | undefined {
    return this.items.find((s): s is FinalAnswerStep => s.kind === "final_answer");
  }

  get actionSteps(): readonly ActionStep[] {
    return this.items.filter((s): s is ActionStep => s.kind === "action");
  }

  /** The condensations this memory carries, in the order they happened. */
  get condensationSteps(): readonly CondensationStep[] {
    return this.items.filter((s): s is CondensationStep => s.kind === "condensation");
  }

  /** The ids a condensation hid; the projection drops exactly these. */
  get forgottenIds(): ReadonlySet<string> {
    const ids = new Set<string>();
    for (const step of this.condensationSteps) {
      for (const id of step.forgotten) ids.add(id);
    }
    return ids;
  }

  /**
   * The transcript handed to the model. Mirrors upstream's to_messages() semantics:
   * the system prompt, the task, then one assistant turn plus one observation turn
   * per action, in order.
   */
  toMessages(options: ToMessagesOptions = {}): ChatMessage[] {
    const messages: ChatMessage[] = [];
    const summaryMode = options.summaryMode ?? false;
    const systemPrompt = options.systemPrompt ?? this.systemPrompt;
    if (!summaryMode && systemPrompt !== undefined) {
      messages.push({ role: "system", content: systemPrompt });
    }
    // A condensation is a read-time projection: the stored steps stay, and the transcript shows
    // the summary in their place. Rendering every summary once, before the surviving steps, keeps
    // the projection pure — restoring the same steps always produces the same messages.
    const forgotten = this.forgottenIds;
    for (const step of this.condensationSteps) {
      messages.push({ role: "user", content: "Earlier steps, condensed:\n" + step.summary });
    }
    for (const step of this.items) {
      if (forgotten.has(step.id)) continue;
      if (options.omitSteps?.has(step.id) === true) continue;
      if (summaryMode) {
        // What the run learned, without what it was thinking: a planning update re-plans from
        // outcomes, so earlier thoughts and earlier plans would bias it towards themselves.
        switch (step.kind) {
          case "task":
            messages.push({
              role: "user",
              content: this.taskContent(step, options.mediaAsText ?? false),
            });
            break;
          case "message":
            messages.push({ role: "user", content: step.from + ": " + step.text });
            break;
          case "action": {
            if (step.toolCalls.length > 0) {
              messages.push({
                role: "user",
                content:
                  "Calling tools:\n" +
                  JSON.stringify(
                    step.toolCalls.map((call) => ({
                      id: call.id,
                      name: call.name,
                      arguments: call.arguments ?? {},
                      ...(call.error === undefined ? {} : { error: call.error }),
                    })),
                  ),
              });
            }
            if (step.error !== undefined) {
              messages.push({ role: "user", content: "Error:\n" + step.error.message });
            }
            if (step.observations !== null) {
              messages.push({ role: "user", content: "Observation:\n" + step.observations });
            }
            break;
          }
          default:
            break;
        }
        continue;
      }
      switch (step.kind) {
        case "task":
          messages.push({
            role: "user",
            content: this.taskContent(step, options.mediaAsText ?? false),
          });
          break;
        case "planning":
          messages.push({ role: "assistant", content: "Plan:\n" + step.plan });
          messages.push({ role: "user", content: "Now proceed with the plan." });
          break;
        case "action": {
          const calls = step.toolCalls;
          if (options.toolResults === "tool-messages" && calls.length > 0) {
            messages.push({
              role: "assistant",
              content: step.modelOutput ?? "",
              toolCalls: calls.map((call) => ({
                id: call.id,
                name: call.name,
                arguments: JSON.stringify(call.arguments ?? {}),
                ...(call.signature === undefined ? {} : { signature: call.signature }),
              })),
            });
            for (const call of calls) {
              messages.push({
                role: "tool",
                toolCallId: call.id,
                name: call.name,
                content:
                  call.error === undefined ? stringifyOutput(call.result) : "Error: " + call.error,
              });
            }
            messages.push(...this.attachmentTurn(step, options.mediaAsText ?? false));
            break;
          }
          if (step.modelOutput !== null) {
            messages.push({ role: "assistant", content: step.modelOutput });
          }
          if (step.observations !== null) {
            messages.push({ role: "user", content: "Observation:\n" + step.observations });
          }
          messages.push(...this.attachmentTurn(step, options.mediaAsText ?? false));
          break;
        }
        case "message":
          messages.push({ role: "user", content: step.from + ": " + step.text });
          break;
        case "final_answer":
        case "system_prompt":
        case "condensation":
          break;
        default:
          break;
      }
    }
    return messages;
  }

  /**
   * The derived chat view used by the React shell (design spec 5.3, layer L1).
   * Deliberately lossy: it is a conversation, not a run.
   */
  toChatMessages(): ChatMessage[] {
    const messages: ChatMessage[] = [];
    for (const step of this.items) {
      if (step.kind === "task") {
        // Every task turn, not just the first: a checkpointed memory spans turns, and a
        // conversation that showed only the newest task would misrepresent it.
        messages.push({ role: "user", content: step.task });
      } else if (step.kind === "action" && step.modelOutput !== null) {
        messages.push({ role: "assistant", content: step.modelOutput });
      } else if (step.kind === "message") {
        messages.push({ role: "user", content: step.from + ": " + step.text });
      } else if (step.kind === "final_answer") {
        messages.push({ role: "assistant", content: stringifyOutput(step.output) });
      }
    }
    return messages;
  }
}

function stringifyOutput(output: unknown): string {
  if (typeof output === "string") return output;
  try {
    return JSON.stringify(output) ?? String(output);
  } catch {
    return String(output);
  }
}
