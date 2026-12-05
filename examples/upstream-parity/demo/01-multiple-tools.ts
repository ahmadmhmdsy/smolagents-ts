import { CodeAgent } from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import { multipleTools } from "../src/multiple-tools.js";
import { scriptedCodeModel } from "../src/model-scripts.js";
import {
  printDivider,
  printFacts,
  printHeader,
  printResult,
  printTask,
  runAsScript,
  streamRun,
} from "./transcript.js";

/**
 * Upstream: examples/multiple_tools.py
 *
 * A CodeAgent writes one program that calls three of the seven tools and answers with all three
 * results. What to watch: the tools are real, the JavaScript is really executed by QuickJS, and
 * the final answer carries what the guest computed.
 */

const TASK = "Compare Paris weather, a currency conversion and the local time.";

export async function main(): Promise<void> {
  printHeader({
    index: 1,
    total: 9,
    slug: "multiple-tools",
    upstream: "examples/multiple_tools.py",
    shows:
      "One CodeAgent turn calls three tools from generated JavaScript — get_weather, " +
      "convert_currency and get_time_in_timezone — and answers with a JSON object built from " +
      "their results. The loop, the QuickJS executor and the tool bridge all run for real.",
    substitutes:
      "The seven tools answer from fixed data instead of WeatherStack, ExchangeRate-API, " +
      "NewsAPI, JokeAPI, WorldTime and uselessfacts, and the model transcript is scripted. " +
      "The tool contracts and the executed program are the upstream ones.",
  });

  printTask(TASK);

  const agent = new CodeAgent({
    model: scriptedCodeModel([
      {
        thought:
          "I should call the weather tool for Paris in Celsius, convert 100 USD to EUR, and " +
          "ask for the time in Europe/Paris, then answer with all three.",
        code: [
          'const weather = await get_weather({ location: "Paris", celsius: true });',
          'const converted = await convert_currency({ amount: 100, from_currency: "USD", to_currency: "EUR" });',
          'const time = await get_time_in_timezone({ location: "Europe/Paris" });',
          "final_answer(JSON.stringify({ weather: weather, converted: converted, time: time }));",
        ].join("\n"),
      },
    ]),
    tools: multipleTools,
    executor: new QuickJSExecutor(),
  });

  const { result } = await streamRun(agent, TASK);

  printResult(result);
  printFacts(result);
  printDivider();
}

runAsScript(import.meta.url, main);
