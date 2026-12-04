import { describe, expect, it } from "vitest";
import { CodeAgent, type AgentEvent, type Tool } from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import {
  openWeatherClient,
  TASK,
  UPSTREAM_CITY,
  WEATHER_TOOL_NAME,
  weatherStructured,
  weatherText,
} from "../src/structured-output-tool.js";
import { directToolContext, scriptedCodeModel } from "../src/model-scripts.js";

/**
 * Recreation notes: upstream `examples/structured_output_tool.py` (huggingface/smolagents at 96f33fa) starts an inline FastMCP weather
 * server, connects with `MCPClient(serverparams, structured_output=True)`, hands the tools
 * to a CodeAgent and asks for the Tokyo temperature in Fahrenheit.
 *
 * Substituted: the Python subprocess server by an in-process transport double that answers
 * the same JSON-RPC verbs (initialize, tools/list, tools/call) with the WeatherInfo model's
 * JSON; and the live LiteLLM model by a scripted transcript. The real MCP client, the real
 * tool adapter and the real agent loop run.
 */

function toolNamed(tools: readonly Tool[], name: string): Tool {
  const found = tools.find((tool) => tool.name === name);
  if (found === undefined) throw new Error("the server listed no tool named " + name);
  return found;
}

describe("structured_output_tool recreation", () => {
  it("returns the joined text when structuredOutput is off", async () => {
    const { client, transport } = await openWeatherClient(false);
    try {
      const tools = await client.getTools();
      expect(tools.map((tool) => tool.name)).toEqual([WEATHER_TOOL_NAME]);
      const weather = toolNamed(tools, WEATHER_TOOL_NAME);
      // Off is upstream's default: the adapter keeps no output schema and answers with the
      // content blocks' text, exactly as mcpadapt does with structured_output=False.
      expect(weather.outputSchema).toBeUndefined();

      const answer = await weather.execute({ city: UPSTREAM_CITY }, directToolContext());
      expect(answer).toBe(weatherText(UPSTREAM_CITY));
      expect(answer).not.toEqual(weatherStructured(UPSTREAM_CITY));

      // The call reached the server under the server's own name and arguments.
      const call = transport.sent.find(
        (message) => "method" in message && message.method === "tools/call",
      );
      expect(call).toMatchObject({
        params: { name: WEATHER_TOOL_NAME, arguments: { city: UPSTREAM_CITY } },
      });
    } finally {
      client.disconnect();
    }
  });

  it("returns the server's structured object when structuredOutput is on", async () => {
    const { client } = await openWeatherClient(true);
    try {
      const weather = toolNamed(await client.getTools(), WEATHER_TOOL_NAME);
      const schema = weather.outputSchema;
      if (schema === undefined) throw new Error("the adapted tool carries no output schema");

      const answer = await weather.execute({ city: UPSTREAM_CITY }, directToolContext());
      expect(answer).toEqual(weatherStructured(UPSTREAM_CITY));
      // The object the server sent satisfies the schema derived from its declared outputSchema.
      expect(schema.safeParse(answer).success).toBe(true);
    } finally {
      client.disconnect();
    }
  });

  it("drives the CodeAgent to an answer computed from the structured value", async () => {
    const { client, transport } = await openWeatherClient(true);
    try {
      const tools = await client.getTools();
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

      const events: AgentEvent[] = [];
      let output: unknown;
      for await (const event of agent.stream(TASK)) {
        events.push(event);
        if (event.type === "run.completed") output = event.result.output;
      }
      expect(String(output)).toBe("72.5");

      const call = transport.sent.find(
        (message) => "method" in message && message.method === "tools/call",
      );
      expect(call).toMatchObject({
        params: { name: WEATHER_TOOL_NAME, arguments: { city: UPSTREAM_CITY } },
      });
    } finally {
      client.disconnect();
    }
  });

  it("records what happens to structuredContent that ignores the declared schema", async () => {
    const mismatched = { location: "Tokyo", temperature: "warm" };
    const { client } = await openWeatherClient(true, { structuredContent: mismatched });
    try {
      const weather = toolNamed(await client.getTools(), WEATHER_TOOL_NAME);
      const schema = weather.outputSchema;
      if (schema === undefined) throw new Error("the adapted tool carries no output schema");

      const answer = await weather.execute({ city: UPSTREAM_CITY }, directToolContext());
      // Honest current behaviour, recorded rather than worked around: the adapter returns the
      // server's structuredContent untouched and never checks it against the output schema it
      // attached, although parameters.ts:60-62 says the schema "is validated". Upstream routes
      // the model through pydantic, so a real parity gap; not fixed here (packages/ is out of
      // scope for this project).
      expect(answer).toEqual(mismatched);
      expect(schema.safeParse(answer).success).toBe(false);
    } finally {
      client.disconnect();
    }
  });
});
