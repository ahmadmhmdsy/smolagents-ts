import { describe, expect, it } from "vitest";
import { CodeAgent, FINAL_ANSWER_TOOL_NAME, scoreRun, type AgentEvent } from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import { multipleTools } from "../src/multiple-tools.js";
import { directToolContext, scriptedCodeModel } from "../src/model-scripts.js";

/**
 * The upstream file asks a live model to combine several tools. This run replays the code turn
 * that model produced, against the same tool names and signatures, with a real executor and a
 * real loop; only the model and the HTTP transport behind the tools are replaced.
 */
describe("multiple_tools recreation", () => {
  it("combines three tools in one executed code turn", async () => {
    const model = scriptedCodeModel([
      {
        thought:
          "I should call the weather tool for Paris in Celsius, convert 100 USD to EUR, and ask for the time in Europe/Paris, then answer with all three.",
        code: [
          'const weather = await get_weather({ location: "Paris", celsius: true });',
          'const converted = await convert_currency({ amount: 100, from_currency: "USD", to_currency: "EUR" });',
          'const time = await get_time_in_timezone({ location: "Europe/Paris" });',
          "final_answer(JSON.stringify({ weather: weather, converted: converted, time: time }));",
        ].join("\n"),
      },
    ]);
    const agent = new CodeAgent({
      model,
      tools: multipleTools,
      executor: new QuickJSExecutor(),
    });

    const events: AgentEvent[] = [];
    let result;
    for await (const event of agent.stream(
      "Compare Paris weather, a currency conversion and the local time.",
    )) {
      events.push(event);
      if (event.type === "run.completed") result = event.result;
    }
    if (result === undefined) throw new Error("the run did not complete");

    const parsed = JSON.parse(String(result.output)) as Record<string, string>;
    expect(parsed.weather).toBe(
      "The current weather in Paris is partly cloudy with a temperature of 21 \u00b0C.",
    );
    expect(parsed.converted).toBe("100 USD is equal to 92.00 EUR.");
    expect(parsed.time).toBe("The current time in Europe/Paris is 2026-12-04T20:15:00+01:00.");

    const scoring = scoreRun(
      { result, events },
      {
        actionSteps: 1,
        output: result.output,
      },
    );
    expect(scoring.checks).toEqual([
      { name: "output", ok: true, detail: "matches" },
      { name: "actionSteps", ok: true, detail: "matches" },
    ]);
    expect(model.calls).toHaveLength(1);
    expect(FINAL_ANSWER_TOOL_NAME).toBe("final_answer");
  });

  it("answers with an error string instead of throwing when a tool has no data", async () => {
    const weather = multipleTools[0];
    const answer = await weather.execute({ location: "Atlantis" }, directToolContext());
    expect(answer).toContain("no weather station recorded");
  });
});
