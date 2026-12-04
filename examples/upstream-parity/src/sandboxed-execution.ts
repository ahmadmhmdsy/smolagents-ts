import { z } from "zod";
import { tool } from "@smolagents-ts/core";

/**
 * A recreation of examples/sandboxed_execution.py.
 *
 * Upstream runs the same code agent four times, once per executor_type — "blaxel", "docker",
 * "e2b" and "modal" — and prints each result, so the example shows that the agent loop does not
 * depend on which sandbox executes its code while the isolation and setup cost do. This port
 * ships a QuickJS-WASM executor rather than those four backends, so the recreation shows the
 * executor contract on the executor that exists and records the rest:
 *
 * | upstream executor | recreated here | why not |
 * |---|---|---|
 * | docker | no | needs a reachable Docker daemon; the gate has none and no image pull is allowed |
 * | e2b | no | needs an E2B API key and a hosted sandbox |
 * | modal | no | needs a Modal account, token and app |
 * | blaxel | no | needs a Blaxel account and sandbox |
 * | quickjs (this port's default) | yes | the shipped executor: a QuickJS realm in the same process |
 *
 * The process backend also shipped with this port (@smolagents-ts/exec-remote/process,
 * `createProcessExecutor`) is not run here: it executes guest code in a real child interpreter
 * with this host's privileges, which the runner's isolation and the example's "sandbox" framing
 * would misrepresent, and the example is about the executor contract, not that backend. Its
 * isolation is the operating system's rather than a boundary the package draws (see that
 * package's scoped entry).
 *
 * Upstream reaches the web with WebSearchTool; the recreation replaces the network call with
 * fixed facts, because a deterministic example may not fetch. The tools below are the fixed-fact
 * substitute, and the guest still has to compute and answer from their values.
 */

/** The fixed fact the web search would have returned: the bridge's length in Paris. */
export const PONT_DES_ARTS_LENGTH_METERS = 155;

/** The fixed fact the web search would have returned: a leopard's top speed. */
export const LEOPARD_SPEED_KM_PER_HOUR = 58;

/** The substituted WebSearchTool: one deterministic snippet, no network. */
export const webSearch = tool({
  name: "web_search",
  description:
    "Searches the web for the given query and returns the snippets. The recreation substitutes a fixed snippet for the live search.",
  inputSchema: z.object({
    query: z.string().describe("The query to send to the search engine."),
  }),
  idempotent: true,
  execute: ({ query }) =>
    "Fixed web snippet for " +
    JSON.stringify(query) +
    ": the Pont des Arts in Paris is " +
    String(PONT_DES_ARTS_LENGTH_METERS) +
    " metres long. A leopard can run at " +
    String(LEOPARD_SPEED_KM_PER_HOUR) +
    " km/h at full speed.",
});

/** A second tool, so the recreation can show more than one call crossing the bridge in a step. */
export const unitConversion = tool({
  name: "convert_units",
  description:
    "Converts a speed in kilometres per hour to metres per second. Returns the number of metres travelled in one second.",
  inputSchema: z.object({
    kmPerHour: z.number().describe("The speed in kilometres per hour."),
  }),
  idempotent: true,
  execute: ({ kmPerHour }) => (kmPerHour * 1000) / 3600,
});

/** The guest program the scripted model writes for the upstream question. */
export const CROSSING_SECONDS_CODE = [
  'const snippet = await web_search({ query: "leopard speed and Pont des Arts length" });',
  "const length = Number(snippet.match(/([0-9]+) metres/)[1]);",
  "const speed = Number(snippet.match(/at ([0-9]+) km\\/h/)[1]);",
  "const metresPerSecond = await convert_units({ kmPerHour: speed });",
  'final_answer((length / metresPerSecond).toFixed(1) + " seconds");',
].join("\n");
