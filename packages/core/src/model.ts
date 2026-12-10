import { UnsupportedContentError } from "./errors.js";
import { hasMedia, messageText } from "./media.js";
import { type TokenUsage, EMPTY_TOKEN_USAGE } from "./types.js";
import type { ChatMessage, ToolCallRequest } from "./types.js";

/** A tool as advertised to the model: JSON Schema, provider-neutral. */
export interface ToolSpec {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  /** Present on a tool its provider runs itself; the host never executes it. */
  kind?: "hosted";
  /** The provider's payload for a hosted tool, passed through for an adapter to render. */
  hosted?: { provider: string; spec: Readonly<Record<string, unknown>> };
}

export type FinishReason = "stop" | "tool_calls" | "length" | "other";

export interface ChatCompletion {
  content: string;
  toolCalls: ToolCallRequest[];
  usage: TokenUsage;
  finishReason: FinishReason;
}

export interface ToolCallDelta {
  index: number;
  id?: string;
  name?: string;
  argumentsDelta?: string;
  /** The call's replay token; see `ToolCallRequest.signature`. */
  signature?: string;
}

export interface ChatCompletionChunk {
  delta: string;
  toolCallDelta?: ToolCallDelta;
  finishReason?: FinishReason;
  /**
   * Present on a stream's final chunk when the provider reports usage. Without it a
   * streamed run cannot account for tokens at all.
   */
  usage?: TokenUsage;
}

/** Accumulates streamed tool-call deltas into whole calls, in index order. */
export class ToolCallAccumulator {
  private readonly open = new Map<number, ToolCallRequest>();

  accept(delta: ToolCallDelta): void {
    const existing = this.open.get(delta.index) ?? { id: "", name: "", arguments: "" };
    if (delta.id !== undefined) existing.id = delta.id;
    if (delta.name !== undefined) existing.name = delta.name;
    if (delta.argumentsDelta !== undefined) existing.arguments += delta.argumentsDelta;
    if (delta.signature !== undefined) existing.signature = delta.signature;
    this.open.set(delta.index, existing);
  }

  finish(): ToolCallRequest[] {
    return [...this.open.entries()].sort(([a], [b]) => a - b).map(([, call]) => call);
  }
}

/**
 * The capability bag. The design record's section 7 spells this `supports`; the
 * name here is `capabilities`, for the same reason the executor seam's bag is
 * `ExecutorCapabilities`. Decision 0011 owns the choice.
 */
export interface ModelCapabilities {
  streaming: boolean;
  toolCalls: boolean;
  images: boolean;
  audio: boolean;
  /**
   * The provider's usable context window in tokens, when the adapter knows it. Condensation
   * reads it to resolve ratio triggers; absent, a policy that uses ratios must name
   * `windowTokens` itself. Never guessed: a wrong window is a silent safety failure.
   */
  contextWindow?: number;
}

export interface GenerateOptions {
  systemPrompt?: string;
  tools?: readonly ToolSpec[];
  stopSequences?: readonly string[];
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
  /**
   * Provider-specific request options, typed by the adapter that reads them. The core carries the
   * object to the model and never reads a field of it, so a cache marker or a vendor knob does not
   * need a core release. Every adapter exports its own interface for this field.
   */
  providerOptions?: Readonly<Record<string, unknown>>;
}

/**
 * The model seam (design spec section 7). Every provider is reachable through this
 * interface, so core never learns a provider name.
 */
export interface Model {
  readonly id: string;
  readonly provider: string;
  readonly capabilities: ModelCapabilities;
  generate(messages: readonly ChatMessage[], options?: GenerateOptions): Promise<ChatCompletion>;
  generateStream(
    messages: readonly ChatMessage[],
    options?: GenerateOptions,
  ): AsyncIterable<ChatCompletionChunk>;
}

/**
 * The version of the adapter contract the loop speaks. An adapter declares the version it was
 * written against; a later breaking change bumps this number, and `upgradeModelAdapter` keeps an
 * adapter written for the previous version working. Nothing here is provider-specific.
 */
export const MODEL_ADAPTER_VERSION = 2 as const;

/** The contract as 0.1.0 shipped it: every message's content is a string. */
export interface ModelAdapterV1 extends Model {
  readonly adapterVersion: 1;
}

/** The current contract: a message's content may be parts, and the adapter maps them to its wire. */
export interface ModelAdapterV2 extends Model {
  readonly adapterVersion: typeof MODEL_ADAPTER_VERSION;
}

/** Whether a model already declares the current contract version. */
function declaresAdapterVersion(model: Model): model is ModelAdapterV2 {
  return (model as { adapterVersion?: unknown }).adapterVersion === MODEL_ADAPTER_VERSION;
}

/** The transcript an earlier contract can read: parts flatten to strings, and media stops here. */
function toStringMessages(messages: readonly ChatMessage[]): readonly ChatMessage[] {
  return messages.map((message) => {
    if (typeof message.content === "string") return message;
    if (hasMedia(message)) {
      throw new UnsupportedContentError(
        "An adapter written before contract version 2 cannot take media",
      );
    }
    return { ...message, content: messageText(message) };
  });
}

/**
 * The upgrade shim for a model written against an earlier contract, or before the contract was
 * numbered. It supplies the version on the model's behalf and hands the model the strings it was
 * written for, refusing media before the call. It reports `images` and `audio` as false whatever
 * the model declared, because those contracts never said what the flag promised (decision 0036).
 */
export function upgradeModelAdapter(model: Model): ModelAdapterV2 {
  if (declaresAdapterVersion(model)) return model;
  return {
    id: model.id,
    provider: model.provider,
    capabilities: { ...model.capabilities, images: false, audio: false },
    adapterVersion: MODEL_ADAPTER_VERSION,
    generate: async (messages, options) => model.generate(toStringMessages(messages), options),
    async *generateStream(messages, options) {
      yield* model.generateStream(toStringMessages(messages), options);
    },
  };
}

const DEFAULT_CAPABILITIES: ModelCapabilities = {
  streaming: true,
  toolCalls: false,
  images: false,
  audio: false,
};

export function modelCapabilities(overrides: Partial<ModelCapabilities> = {}): ModelCapabilities {
  return { ...DEFAULT_CAPABILITIES, ...overrides };
}

/**
 * Drains a chunk stream into a single completion. An adapter that only speaks
 * non-streaming HTTP can implement generateStream by yielding one chunk, and an
 * adapter that streams can reuse this to satisfy generate().
 */
export async function collectCompletion(
  chunks: AsyncIterable<ChatCompletionChunk>,
  usage?: TokenUsage,
): Promise<ChatCompletion> {
  let content = "";
  let finishReason: FinishReason = "stop";
  let streamUsage: TokenUsage | undefined;
  const accumulator = new ToolCallAccumulator();

  for await (const chunk of chunks) {
    content += chunk.delta;
    if (chunk.toolCallDelta !== undefined) accumulator.accept(chunk.toolCallDelta);
    if (chunk.finishReason !== undefined) finishReason = chunk.finishReason;
    if (chunk.usage !== undefined) streamUsage = chunk.usage;
  }

  // The caller's total wins when it has one; otherwise the stream's own report is used.
  const total = usage ?? streamUsage ?? EMPTY_TOKEN_USAGE;
  return { content, toolCalls: accumulator.finish(), usage: { ...total }, finishReason };
}
