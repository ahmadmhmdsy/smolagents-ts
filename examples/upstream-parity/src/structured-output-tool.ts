import {
  LATEST_PROTOCOL_VERSION,
  MCPClient,
  type MCPMessage,
  type MCPTransport,
} from "@smolagents-ts/mcp";

/**
 * A recreation of upstream `examples/structured_output_tool.py` (huggingface/smolagents at 96f33fa).
 *
 * Upstream writes an inline FastMCP server in the same file, starts it over stdio, connects
 * with `MCPClient(serverparams, structured_output=True)`, hands the listed tools to a
 * CodeAgent and asks for a temperature in Fahrenheit. The structured pydantic `WeatherInfo`
 * the server returns is the point: the tool's answer is an object, not a sentence.
 *
 * Substitutions, and why:
 * - No subprocess and no Python in CI, so the server is an in-process MCPTransport that
 *   answers the same three verbs the client sends — initialize, tools/list, tools/call — with
 *   the WeatherInfo model's JSON. Upstream's `with MCPClient(...) as tools` becomes
 *   `MCPClient.create(...)` plus `getTools()` and `disconnect()`, the port's documented
 *   context-manager replacement.
 * - The server's text content is a fixed sentence rather than FastMCP's serialization of the
 *   model; the structuredContent is the model's fields. The test uses the text block only to
 *   show the structuredOutput=false path.
 * - Upstream's live LiteLLM model is replaced by a scripted transcript (the test drives it);
 *   this module only supplies the client and the server double.
 */

/** The upstream server's tool name; the same name the model calls. */
export const WEATHER_TOOL_NAME = "get_weather_info";

/** What the player (upstream: the model) asks. */
export const TASK = "What is the temperature in Tokyo in Fahrenheit?";

/** The city the scripted transcript calls the tool with. */
export const UPSTREAM_CITY = "Tokyo";

/** The JSON-RPC endpoint the client addresses; the transportFactory never fetches it. */
export const MCP_SERVER_URL = "http://fixture.invalid/mcp";

/**
 * `get_weather_info`'s input schema, as the FastMCP server would publish it for
 * `def get_weather_info(city: str)`.
 */
export const WEATHER_INPUT_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: { city: { type: "string", description: "The city to report on." } },
  required: ["city"],
  additionalProperties: false,
};

/**
 * The pydantic `WeatherInfo` model as the MCP outputSchema: location, temperature (°C),
 * conditions and a humidity constrained to 0-100. The adapter turns this into a Zod schema
 * when structuredOutput is on (`tool-adapter.ts:106-114`).
 */
export const WEATHER_OUTPUT_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    location: { type: "string", description: "The location name" },
    temperature: { type: "number", description: "Temperature in Celsius" },
    conditions: { type: "string", description: "Weather conditions" },
    humidity: { type: "integer", description: "Humidity percentage", minimum: 0, maximum: 100 },
  },
  required: ["location", "temperature", "conditions", "humidity"],
  additionalProperties: false,
};

/** The tool entry `tools/list` returns, in the order and shape the protocol defines. */
export const WEATHER_TOOL_ENTRY: Record<string, unknown> = {
  name: WEATHER_TOOL_NAME,
  description: "Get weather information for a location as structured data.",
  inputSchema: WEATHER_INPUT_SCHEMA,
  outputSchema: WEATHER_OUTPUT_SCHEMA,
};

/** The text block FastMCP's server would return beside the structured content. */
export function weatherText(city: string): string {
  return "Weather in " + city + ": 22.5 C, partly cloudy, humidity 65%.";
}

/** The WeatherInfo model's fields, exactly as the pydantic object carries them. */
export function weatherStructured(city: string): Record<string, unknown> {
  return { location: city, temperature: 22.5, conditions: "partly cloudy", humidity: 65 };
}

export interface StructuredWeatherTransportOptions {
  /**
   * Return this object as structuredContent instead of the model-shaped one, so a test can
   * observe what the adapter does with a server object that does not satisfy the schema.
   */
  readonly structuredContent?: Record<string, unknown>;
}

/**
 * The inline FastMCP server as a transport double. It answers the three verbs the client
 * sends and records every message, so a test can assert that the tool call reached the
 * server under the server's own name.
 *
 * The client hands this transport the same MCPTransport seam an official SDK transport
 * satisfies (decision 0015); nothing here is a mock of the client.
 */
export class StructuredWeatherTransport implements MCPTransport {
  /** Every message the client sent, including the initialized notification. */
  readonly sent: MCPMessage[] = [];
  onclose?: () => void;
  onerror?: (error: Error) => void;
  onmessage?: (message: MCPMessage) => void;
  sessionId?: string;
  setProtocolVersion?: (version: string) => void;

  private readonly structuredContent: Record<string, unknown> | undefined;
  private closed = false;

  constructor(options: StructuredWeatherTransportOptions = {}) {
    this.structuredContent = options.structuredContent;
  }

  start(): Promise<void> {
    return Promise.resolve();
  }

  send(message: MCPMessage): Promise<void> {
    if (this.closed) return Promise.reject(new Error("StructuredWeatherTransport is closed"));
    this.sent.push(message);
    // notifications/initialized has no id and takes no reply; the client sends it after the
    // initialize response, so it is recorded but not answered.
    if (!("method" in message) || !("id" in message)) return Promise.resolve();
    const reply = this.replyFor(message.method, message.params);
    this.onmessage?.({ jsonrpc: "2.0", id: message.id, ...reply });
    return Promise.resolve();
  }

  close(): Promise<void> {
    if (this.closed) return Promise.resolve();
    this.closed = true;
    this.onclose?.();
    return Promise.resolve();
  }

  private replyFor(
    method: string,
    params: Record<string, unknown> | undefined,
  ): { result: Record<string, unknown> } | { error: { code: number; message: string } } {
    switch (method) {
      case "initialize":
        return {
          result: {
            protocolVersion: LATEST_PROTOCOL_VERSION,
            capabilities: { tools: {} },
            serverInfo: { name: "Weather Service", version: "1.0.0" },
          },
        };
      case "tools/list":
        return { result: { tools: [WEATHER_TOOL_ENTRY] } };
      case "tools/call":
        return this.callTool(params);
      default:
        return { error: { code: -32601, message: "Method not found: " + method } };
    }
  }

  private callTool(
    params: Record<string, unknown> | undefined,
  ): { result: Record<string, unknown> } | { error: { code: number; message: string } } {
    const requested = params?.["name"];
    if (requested !== WEATHER_TOOL_NAME) {
      return { error: { code: -32602, message: "Unknown tool: " + String(requested) } };
    }
    const args = params?.["arguments"];
    const city =
      args !== null &&
      typeof args === "object" &&
      typeof (args as Record<string, unknown>)["city"] === "string"
        ? ((args as Record<string, unknown>)["city"] as string)
        : UPSTREAM_CITY;
    return {
      result: {
        content: [{ type: "text", text: weatherText(city) }],
        structuredContent: this.structuredContent ?? weatherStructured(city),
      },
    };
  }
}

/**
 * Upstream's `with MCPClient(serverparams, structured_output=True) as tools`: the client
 * connects during construction, the caller reads `getTools()`, and disconnect() tears it
 * down. Opening and closing is the test's job, so a failure mid-run still closes.
 */
export async function openWeatherClient(
  structuredOutput: boolean,
  options: StructuredWeatherTransportOptions = {},
): Promise<{ readonly client: MCPClient; readonly transport: StructuredWeatherTransport }> {
  const transport = new StructuredWeatherTransport(options);
  const client = await MCPClient.create([{ url: MCP_SERVER_URL }], {
    transportFactory: () => transport,
    structuredOutput,
  });
  return { client, transport };
}
