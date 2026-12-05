import { CodeAgent, type Tool } from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import {
  openWeatherClient,
  TASK,
  UPSTREAM_CITY,
  WEATHER_TOOL_NAME,
} from "../src/structured-output-tool.js";
import { directToolContext, scriptedCodeModel } from "../src/model-scripts.js";
import {
  formatValue,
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
 * Upstream: examples/structured_output_tool.py
 *
 * An MCP server advertises a weather tool whose output is a typed object. What to watch: with
 * structuredOutput off the tool answers with the text block; with it on the same call answers
 * with the server's structured object, and the agent computes the Fahrenheit value from that
 * object's field.
 */

function toolNamed(tools: readonly Tool[], name: string): Tool {
  const found = tools.find((candidate) => candidate.name === name);
  if (found === undefined) throw new Error("the server listed no tool named " + name);
  return found;
}

export async function main(): Promise<void> {
  printHeader({
    index: 4,
    total: 9,
    slug: "structured-output-tool",
    upstream: "examples/structured_output_tool.py",
    shows:
      "One MCP client, one weather tool, two switches. Off: the tool returns the server's " +
      "text. On: it returns the server's structuredContent, and the agent computes 72.5 °F " +
      "from the temperature field.",
    substitutes:
      "The inline FastMCP stdio server is an in-process MCP transport that answers the same " +
      "initialize/list/call verbs with the WeatherInfo JSON, and the model transcript is " +
      "scripted. The MCP client, the tool adapter and the agent loop are the real ones.",
  });

  printTask(TASK);

  section("structuredOutput: false (upstream's default)");
  {
    const { client } = await openWeatherClient(false);
    try {
      const tools = await client.getTools();
      const weather = toolNamed(tools, WEATHER_TOOL_NAME);
      keyValue(
        "tools listed",
        tools.map((tool) => tool.name),
      );
      keyValue("output schema attached", weather.outputSchema === undefined ? "none" : "yes");
      const answer = await weather.execute({ city: UPSTREAM_CITY }, directToolContext());
      keyValue("tool answer", answer);
      console.log("  The answer is the text block, as mcpadapt returns it with the switch off.");
    } finally {
      client.disconnect();
    }
  }

  section("structuredOutput: true");
  {
    const { client } = await openWeatherClient(true);
    try {
      const tools = await client.getTools();
      const weather = toolNamed(tools, WEATHER_TOOL_NAME);
      keyValue("output schema attached", weather.outputSchema === undefined ? "none" : "yes");
      const answer = await weather.execute({ city: UPSTREAM_CITY }, directToolContext());
      keyValue("tool answer", answer);
      console.log("  The answer is the server's structured object, not a sentence.");

      const agent = new CodeAgent({
        model: scriptedCodeModel([
          {
            thought:
              "The MCP tool returns the temperature in Celsius, so convert 22.5 C to Fahrenheit.",
            code: [
              'const weather = await get_weather_info({ city: "Tokyo" });',
              "final_answer(String((weather.temperature * 9) / 5 + 32));",
            ].join("\n"),
          },
        ]),
        tools,
        executor: new QuickJSExecutor(),
      });
      const { result } = await streamRun(agent, TASK);
      printResult(result);
      printFacts(result);
      if (String(result.output) !== "72.5")
        throw new Error("the structured path did not answer 72.5");
    } finally {
      client.disconnect();
    }
  }

  section("honest note: what is NOT enforced here");
  {
    const mismatched = { location: "Tokyo", temperature: "warm" };
    const { client } = await openWeatherClient(true, { structuredContent: mismatched });
    try {
      const weather = toolNamed(await client.getTools(), WEATHER_TOOL_NAME);
      const schema = weather.outputSchema;
      const answer = await weather.execute({ city: UPSTREAM_CITY }, directToolContext());
      keyValue("server sent", formatValue(mismatched));
      keyValue("tool returned", answer);
      keyValue(
        "value satisfies the carried schema",
        schema === undefined ? "no schema" : schema.safeParse(answer).success,
      );
      console.log("  The output schema is carried on the adapted tool, not enforced on the normal");
      console.log("  tool path. Upstream routes the value through pydantic, so this is a real");
      console.log("  parity gap, recorded in the report as an open decision (task T-87).");
    } finally {
      client.disconnect();
    }
  }

  printDivider();
}

runAsScript(import.meta.url, main);
