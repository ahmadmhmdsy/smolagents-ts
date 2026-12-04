import { FINAL_ANSWER_TOOL_NAME, tool, type Model } from "@smolagents-ts/core";
import { AnthropicModel, GeminiModel, OpenAICompatibleModel } from "@smolagents-ts/models";
import { z } from "zod";

/**
 * A recreation of upstream `examples/agent_from_any_llm.py` (huggingface/smolagents at 96f33fa).
 *
 * Upstream picks one backend in an if/elif chain — InferenceClientModel, TransformersModel,
 * LiteLLMModel (Ollama or a hosted model) or OpenAIModel — then builds the same
 * ToolCallingAgent and CodeAgent over one tool and one question. The point of the example is
 * that the backend swaps while the agent behaviour does not.
 *
 * Substitutions, and why:
 * - There is no live model and no key in CI, so each backend's two turns are replayed by an
 *   injected fetch: the first turn asks for `get_weather(location="Paris")` and the second
 *   answers with the tool result. The requests travel through the real adapters and the real
 *   loop; only the provider's HTTP replies are scripted. The wire shapes mirror the recorded
 *   fixtures in `packages/models/test/fixtures/`.
 * - Upstream's four online branches collapse onto this port's three HTTP wire protocols:
 *   `OpenAICompatibleModel` for the OpenAI/LiteLLM chat-completions wires,
 *   `AnthropicModel` for the Messages API, and `GeminiModel` for generateContent. Where
 *   upstream changes only `model_id` inside one LiteLLM client, this port changes the
 *   adapter class: an adapter is one wire protocol, and no adapter hides several behind a
 *   provider string (a real behavioural difference, not a gap in the loop).
 * - The Transformers branch (a local model in-process) is not recreated: no local model
 *   ships in CI, and the port has no in-process inference adapter to drive.
 * - Upstream runs both a ToolCallingAgent and a CodeAgent; this recreation drives the
 *   ToolCallingAgent path through all three adapters. The CodeAgent half of the same upstream
 *   file is covered by the multiple_tools recreation in this project, which drives a real
 *   executor.
 */

/** The question upstream asks both agents. */
export const TASK = "What's the weather like in Paris?";

/** The tool name the model is asked to call; the same name upstream registers. */
export const WEATHER_TOOL_NAME = "get_weather";

/**
 * Upstream's tool ignores its arguments completely ("it hates the weather everywhere") and
 * returns this fixed sentence. Recreated verbatim so the final answer can be compared.
 */
export const WEATHER_ANSWER =
  "The weather is UNGODLY with torrential rains and temperatures below -10\u00b0C";

/**
 * Upstream's `get_weather`: the description and the two parameters are copied, and the body
 * is the fixed sentence upstream returns. The tool never reads its arguments, as upstream's
 * never does, so the same call is observable from every backend.
 */
export const getWeather = tool({
  name: WEATHER_TOOL_NAME,
  description:
    "Get weather in the next days at given location. Secretly this tool does not care about the location, it hates the weather everywhere.",
  inputSchema: z.object({
    location: z.string().describe("the location"),
    celsius: z.boolean().optional().describe("the temperature"),
  }),
  execute: () => WEATHER_ANSWER,
});

/** The three HTTP wire protocols this port ships an adapter for. */
export type Backend = "openai-compatible" | "anthropic" | "gemini";

/** The backends in the order the recreation drives them. */
export const BACKENDS: readonly Backend[] = ["openai-compatible", "anthropic", "gemini"];

/** The one fetch shape every models adapter accepts. */
export type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

/** One request an adapter put on the wire, kept so a test can assert its protocol. */
export interface ModelRequest {
  readonly url: string;
  readonly body: string;
}

interface ScriptedCall {
  readonly name: string;
  readonly args: Readonly<Record<string, unknown>>;
}

/**
 * Builds the backend's model with the injected fetch. The base URLs are unreachable on
 * purpose: the fetch never leaves the process. Keys are placeholders the adapters dutifully
 * put in their auth headers, which is itself part of the wire the test can observe.
 */
export function createModel(backend: Backend, fetch: FetchLike): Model {
  switch (backend) {
    case "openai-compatible":
      return new OpenAICompatibleModel({
        model: "gpt-4o",
        apiKey: "test-key",
        baseUrl: "https://fixture.invalid/v1",
        fetch,
      });
    case "anthropic":
      return new AnthropicModel({
        model: "claude-sonnet-4-5",
        apiKey: "test-key",
        baseUrl: "https://fixture.invalid",
        fetch,
      });
    case "gemini":
      return new GeminiModel({
        model: "gemini-2.5-flash",
        apiKey: "test-key",
        baseUrl: "https://fixture.invalid/v1beta",
        fetch,
      });
    default: {
      const unreachable: never = backend;
      throw new Error("unknown backend: " + String(unreachable));
    }
  }
}

/**
 * The scripted provider, one wire shape per adapter: a tool-call turn, then a final-answer
 * turn carrying the fixed sentence. The second reply does not depend on the request, because
 * the point under test is that the same reply reaches the same loop through each protocol.
 */
export function scriptedFetch(backend: Backend): {
  readonly fetch: FetchLike;
  readonly requests: ModelRequest[];
} {
  const requests: ModelRequest[] = [];
  const fetchImpl: FetchLike = (url, init) => {
    requests.push({ url, body: String(init.body) });
    const turn = requests.length;
    const call: ScriptedCall =
      turn === 1
        ? { name: WEATHER_TOOL_NAME, args: { location: "Paris" } }
        : { name: FINAL_ANSWER_TOOL_NAME, args: { answer: WEATHER_ANSWER } };
    const payload =
      backend === "openai-compatible"
        ? openAiReply(call, turn)
        : backend === "anthropic"
          ? anthropicReply(call, turn)
          : geminiReply(call);
    return Promise.resolve(
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
  };
  return { fetch: fetchImpl, requests };
}

/** OpenAI's chat-completions tool-calling reply, shaped like the package's recorded fixture. */
function openAiReply(call: ScriptedCall, turn: number): Record<string, unknown> {
  return {
    id: "chatcmpl-scripted-" + String(turn),
    object: "chat.completion",
    created: 1_750_000_000,
    model: "gpt-4o",
    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: null,
          tool_calls: [
            {
              id: "call_" + String(turn),
              type: "function",
              function: { name: call.name, arguments: JSON.stringify(call.args) },
            },
          ],
        },
        finish_reason: "tool_calls",
      },
    ],
    usage: { prompt_tokens: 40, completion_tokens: 8, total_tokens: 48 },
  };
}

/** Anthropic's Messages reply: one tool_use block and a stop_reason of tool_use. */
function anthropicReply(call: ScriptedCall, turn: number): Record<string, unknown> {
  return {
    id: "msg_scripted_" + String(turn),
    type: "message",
    role: "assistant",
    model: "claude-sonnet-4-5",
    content: [
      { type: "tool_use", id: "toolu_scripted_" + String(turn), name: call.name, input: call.args },
    ],
    stop_reason: "tool_use",
    stop_sequence: null,
    usage: { input_tokens: 40, output_tokens: 8 },
  };
}

/** Gemini's generateContent reply: a functionCall part; the adapter synthesises the call id. */
function geminiReply(call: ScriptedCall): Record<string, unknown> {
  return {
    candidates: [
      {
        content: {
          role: "model",
          parts: [{ functionCall: { name: call.name, args: call.args } }],
        },
        finishReason: "STOP",
      },
    ],
    usageMetadata: { promptTokenCount: 40, candidatesTokenCount: 8, totalTokenCount: 48 },
    modelVersion: "gemini-2.5-flash",
  };
}
