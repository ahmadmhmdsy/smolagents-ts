import {
  CODE_FENCE,
  MockModel,
  noopLogger,
  type MockTurnInput,
  type ToolCallRequest,
  type ToolContext,
} from "@smolagents-ts/core";

/**
 * One scripted CodeAgent turn: a thought and the code block the agent should run.
 *
 * The upstream examples call a live model; a recreation cannot, so every scripted run replays
 * the transcript a model produced in the upstream run instead. The transcript is data, not a
 * mock of the loop: the loop, the executor and the tool bridge all run for real.
 */
export function codeTurn(thought: string, code: string): string {
  return "Thought: " + thought + "\nCode:\n" + CODE_FENCE + "\n" + code + "\n" + CODE_FENCE;
}

/**
 * A model whose whole transcript is a list of scripted turns: a code turn when given the parts,
 * or the literal text when given a string (a planning pass consumes a plain-text reply).
 */
export function scriptedCodeModel(
  turns: readonly (string | { readonly thought: string; readonly code: string })[],
): MockModel {
  return new MockModel(
    turns.map((turn) => (typeof turn === "string" ? turn : codeTurn(turn.thought, turn.code))),
  );
}

/** One tool call as the tool-calling wire carries it. */
export function toolCall(name: string, args: unknown, id = "call_1"): ToolCallRequest {
  return { id, name, arguments: JSON.stringify(args) };
}

/**
 * One scripted ToolCallingAgent turn. The last turn of such a transcript is normally the
 * `final_answer` call, because a text-only turn ends the loop the way upstream's does.
 */
export function toolTurn(calls: readonly ToolCallRequest[], content = ""): MockTurnInput {
  return { content, finishReason: "tool_calls", toolCalls: [...calls] };
}

/** A model whose transcript is a list of tool-call turns and text turns. */
export function scriptedToolModel(turns: readonly MockTurnInput[]): MockModel {
  return new MockModel([...turns]);
}

/** The context a tool needs when a recreation calls its `execute` directly, outside a run. */
export function directToolContext(): ToolContext {
  return {
    signal: new AbortController().signal,
    fetch: globalThis.fetch,
    callId: "direct-call",
    stepIndex: 0,
    logger: noopLogger,
  };
}
