import { describe, expect, it } from "vitest";
import { ToolCallingAgent, type AgentEvent } from "@smolagents-ts/core";
import {
  BACKENDS,
  createModel,
  getWeather,
  scriptedFetch,
  TASK,
  WEATHER_ANSWER,
  WEATHER_TOOL_NAME,
  type Backend,
  type ModelRequest,
} from "../src/agent-from-any-llm.js";

/**
 * Recreation notes: upstream `examples/agent_from_any_llm.py` (huggingface/smolagents at 96f33fa) runs one agent per model backend over the
 * same weather tool and question. Here the backend is one of this port's three HTTP model
 * adapters, and each adapter's two replies are scripted from its own wire shape; the
 * ToolCallingAgent loop, the tool and the final-answer path run for real.
 *
 * Substituted: live InferenceClient/LiteLLM/OpenAI inference by an injected fetch; the
 * Transformers/local branch is not recreated because no local model ships in CI. What the
 * test proves is narrower than upstream: the same task and tool call answer identically
 * through three wire protocols. It does not prove a live provider call.
 */

/** Where each adapter sends its completion request, from the adapters' own tests. */
const EXPECTED_URL: Readonly<Record<Backend, string>> = {
  "openai-compatible": "https://fixture.invalid/v1/chat/completions",
  anthropic: "https://fixture.invalid/v1/messages",
  gemini: "https://fixture.invalid/v1beta/models/gemini-2.5-flash:generateContent",
};

function bodyOf(request: ModelRequest | undefined): Record<string, unknown> {
  if (request === undefined) throw new Error("the adapter sent no request");
  return JSON.parse(request.body) as Record<string, unknown>;
}

/** The final answer and the executed tool call, collected from the real event stream. */
async function runBackend(backend: Backend): Promise<{
  readonly output: unknown;
  readonly requests: readonly ModelRequest[];
  readonly toolRequests: readonly unknown[];
  readonly toolOutputs: readonly unknown[];
}> {
  const scripted = scriptedFetch(backend);
  const agent = new ToolCallingAgent({
    model: createModel(backend, scripted.fetch),
    tools: [getWeather],
  });

  const events: AgentEvent[] = [];
  let output: unknown;
  for await (const event of agent.stream(TASK)) {
    events.push(event);
    if (event.type === "run.completed") output = event.result.output;
  }
  if (output === undefined) throw new Error("the " + backend + " run did not complete");
  return {
    output,
    requests: scripted.requests,
    toolRequests: events.flatMap((event) =>
      event.type === "action.requested" && event.name === WEATHER_TOOL_NAME ? [event.args] : [],
    ),
    toolOutputs: events.flatMap((event) =>
      event.type === "action.result" && event.name === WEATHER_TOOL_NAME ? [event.output] : [],
    ),
  };
}

describe("agent_from_any_llm recreation", () => {
  it("answers the same question from the same tool call through all three adapters", async () => {
    const answers: unknown[] = [];

    for (const backend of BACKENDS) {
      const run = await runBackend(backend);

      // Same final answer, and the tool really ran with the scripted argument.
      expect(String(run.output)).toBe(WEATHER_ANSWER);
      expect(run.toolRequests).toEqual([{ location: "Paris" }]);
      expect(run.toolOutputs).toEqual([WEATHER_ANSWER]);

      // Two model turns: the tool call, then the final answer carrying the tool's result.
      expect(run.requests).toHaveLength(2);
      expect(run.requests[0]?.url).toBe(EXPECTED_URL[backend]);
      expect(run.requests[1]?.body).toContain(WEATHER_ANSWER);

      // The transcript style is the tool-call one on every backend: the tool result is not an
      // Observation in the prompt text, it is a provider-shaped tool message.
      const firstBody = bodyOf(run.requests[0]);
      expect(JSON.stringify(firstBody)).toContain(WEATHER_TOOL_NAME);

      answers.push(run.output);
    }

    expect(answers).toHaveLength(BACKENDS.length);
    expect(answers.every((answer) => answer === WEATHER_ANSWER)).toBe(true);
  });

  it("renders the same tool call and result in each provider's own wire shape", async () => {
    const openAi = await runBackend("openai-compatible");
    const anthropic = await runBackend("anthropic");
    const gemini = await runBackend("gemini");

    // OpenAI-compatible: an assistant message with tool_calls, then a role "tool" message.
    const openAiSecond = bodyOf(openAi.requests[1]);
    expect(JSON.stringify(openAiSecond["messages"])).toContain('"role":"tool"');
    expect(JSON.stringify(openAiSecond["messages"])).toContain(WEATHER_ANSWER);

    // Anthropic: an assistant tool_use block, then a user turn with a tool_result block.
    const anthropicSecond = bodyOf(anthropic.requests[1]);
    expect(JSON.stringify(anthropicSecond["messages"])).toContain('"type":"tool_result"');
    expect(JSON.stringify(anthropicSecond["messages"])).toContain(WEATHER_ANSWER);

    // Gemini: a model functionCall part, then a functionResponse part.
    const geminiSecond = bodyOf(gemini.requests[1]);
    expect(JSON.stringify(geminiSecond["contents"])).toContain('"functionResponse"');
    expect(JSON.stringify(geminiSecond["contents"])).toContain(WEATHER_ANSWER);

    // The three first turns are three different protocols, not one body with a different URL.
    const firstBodies = [openAi, anthropic, gemini].map((run) => bodyOf(run.requests[0]));
    expect(new Set(firstBodies.map((body) => Object.keys(body).sort().join(","))).size).toBe(3);
  });
});
