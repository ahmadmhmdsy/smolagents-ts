import { ToolCallingAgent } from "@smolagents-ts/core";
import {
  BACKENDS,
  createModel,
  getWeather,
  scriptedFetch,
  TASK,
  WEATHER_ANSWER,
  type Backend,
} from "../src/agent-from-any-llm.js";
import {
  keyValue,
  printDivider,
  printFacts,
  printHeader,
  printResult,
  printTask,
  runAsScript,
  section,
  streamRun,
} from "./transcript.js";

/**
 * Upstream: examples/agent_from_any_llm.py
 *
 * One tool, one question, three backends: OpenAI-compatible chat completions, Anthropic's
 * Messages API and Gemini's generateContent. What to watch: the same tool call and the same
 * final answer arrive through three different wire protocols, because the agent loop does not
 * know which adapter answered.
 */

const MODEL_NAMES: Readonly<Record<Backend, string>> = {
  "openai-compatible": "gpt-4o",
  anthropic: "claude-sonnet-4-5",
  gemini: "gemini-2.5-flash",
};

export async function main(): Promise<void> {
  printHeader({
    index: 3,
    total: 9,
    slug: "agent-from-any-llm",
    upstream: "examples/agent_from_any_llm.py",
    shows:
      "A ToolCallingAgent runs against three shipped adapters in turn. Each adapter sends its " +
      "own protocol's body and parses its own reply shape, yet the tool runs once per backend " +
      "with { location: 'Paris' } and every backend answers with the same sentence.",
    substitutes:
      "No key and no network: each adapter's two replies are scripted from the recorded wire " +
      "fixtures. The adapters, the loop and the tool run for real; only the provider's HTTP " +
      "response is fixed. The in-process Transformers branch has no counterpart here.",
  });

  printTask(TASK);

  for (const backend of BACKENDS) {
    section("backend: " + backend + " (" + MODEL_NAMES[backend] + ")");
    const scripted = scriptedFetch(backend);
    const agent = new ToolCallingAgent({
      model: createModel(backend, scripted.fetch),
      tools: [getWeather],
    });

    const { result } = await streamRun(agent, TASK);

    printResult(result);
    keyValue("first request", scripted.requests[0]?.url ?? "(none)");
    keyValue("model turns", scripted.requests.length);
    keyValue("final answer", result.output);
    if (String(result.output) !== WEATHER_ANSWER) {
      throw new Error("the " + backend + " backend did not return the expected answer");
    }
    printFacts(result);
  }

  section("what the three runs share");
  console.log("  The answer, the tool call and its argument are identical on every backend:");
  console.log("  only the request body and the reply shape differ, and that difference lives in");
  console.log("  the adapter, not in the loop or the tool.");

  printDivider();
}

runAsScript(import.meta.url, main);
