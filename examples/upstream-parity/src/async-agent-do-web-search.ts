import {
  EMPTY_TOKEN_USAGE,
  modelCapabilities,
  type ChatCompletion,
  type ChatCompletionChunk,
  type ChatMessage,
  type GenerateOptions,
  type Model,
  type ModelCapabilities,
  type TokenUsage,
} from "@smolagents-ts/core";
import { codeTurn } from "./model-scripts.js";

/**
 * A recreation of examples/async_agent_main.py from the upstream smolagents repository.
 *
 * The upstream file is a Starlette endpoint that runs a synchronous `CodeAgent.run` through
 * `anyio.to_thread.run_sync`, awaits the worker thread, and returns the result as JSON. Its agent
 * registers `tools=[]` (the async example downloads no web search; the assignment's working name
 * is the only place a search appears).
 *
 * What is substituted, and why: this port's `run()` is already asynchronous, so there is no
 * synchronous call to hand to a worker thread and no HTTP server to stand up in a deterministic
 * test. What remains of the contract is the part the endpoint depends on, and this recreation
 * exercises exactly that: awaiting a run produces its result, a run's stream is ordered, and more
 * than one run can be in flight at the same time. The model double below records when each turn
 * starts and then waits on a shared gate, so a test can prove both loops were in flight at once
 * without measuring wall-clock time.
 */

/** A promise and the function that settles it; the gate is built from these. */
function deferred(): { readonly promise: Promise<void>; readonly resolve: () => void } {
  let resolve = (): void => undefined;
  const promise = new Promise<void>((settle) => {
    resolve = settle;
  });
  return { promise, resolve };
}

/**
 * A one-shot barrier shared by the model doubles: each model turn records its start, the gate
 * reports when the expected number have started, and no turn returns until the test opens it.
 * The order of events is deterministic; no delay or timer is involved.
 */
export class StartGate {
  private readonly opened = deferred();
  private readonly bothStarted = deferred();
  private started = 0;

  constructor(private readonly expected: number = 2) {}

  /** Record one started model turn; the gate resolves its "both started" promise once enough have. */
  noteStart(): void {
    this.started += 1;
    if (this.started >= this.expected) this.bothStarted.resolve();
  }

  /** Let every waiting model turn return. */
  open(): void {
    this.opened.resolve();
  }

  /** Resolves once the expected number of model turns have started; never unblocks them. */
  whenBothStarted(): Promise<void> {
    return this.bothStarted.promise;
  }

  /** Resolves after `open`. */
  whenOpen(): Promise<void> {
    return this.opened.promise;
  }

  /** How many model turns have started; read only after the promises above resolve. */
  get starts(): number {
    return this.started;
  }
}

export interface GatedModelOptions {
  /** A label for the transcript this double replays, used only to keep the two runs distinct. */
  readonly label: string;
  readonly thought: string;
  /** The code block the agent should run and answer from. */
  readonly code: string;
  readonly gate: StartGate;
  /** The usage this turn reports; defaults to an empty report like a provider that omits it. */
  readonly usage?: TokenUsage;
}

/**
 * The scripted model double for the async contract. It implements the core `Model` seam directly
 * (the same shape `MockModel` implements) so the test can hold a turn open at the gate; every
 * call is recorded, which is how the test proves both loops had entered the model call.
 */
export class GatedModel implements Model {
  readonly id: string;
  readonly provider = "gated-scripted";
  readonly capabilities: ModelCapabilities = modelCapabilities({
    streaming: true,
    toolCalls: true,
  });

  /** Every transcript this double was asked, in call order. */
  readonly calls: ChatMessage[][] = [];

  private readonly gate: StartGate;
  private readonly thought: string;
  private readonly code: string;
  private readonly usage: TokenUsage;

  constructor(options: GatedModelOptions) {
    this.id = "gated-" + options.label;
    this.gate = options.gate;
    this.thought = options.thought;
    this.code = options.code;
    this.usage = options.usage ?? EMPTY_TOKEN_USAGE;
  }

  /** How many model turns have started; unlike the gate counter this also counts after it opens. */
  get startCount(): number {
    return this.calls.length;
  }

  async generate(
    messages: readonly ChatMessage[],
    _options?: GenerateOptions,
  ): Promise<ChatCompletion> {
    this.calls.push([...messages]);
    this.gate.noteStart();
    await this.gate.whenOpen();
    return {
      content: codeTurn(this.thought, this.code),
      toolCalls: [],
      usage: { ...this.usage },
      finishReason: "stop",
    };
  }

  async *generateStream(
    messages: readonly ChatMessage[],
    options?: GenerateOptions,
  ): AsyncIterable<ChatCompletionChunk> {
    const completion = await this.generate(messages, options);
    yield { delta: completion.content };
    yield { delta: "", finishReason: completion.finishReason, usage: completion.usage };
  }
}
