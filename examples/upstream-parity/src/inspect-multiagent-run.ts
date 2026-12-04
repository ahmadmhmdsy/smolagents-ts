import { z } from "zod";
import { tool } from "@smolagents-ts/core";

/**
 * A recreation of examples/inspect_multiagent_run.py from the upstream smolagents repository.
 *
 * The upstream file builds a web-search ToolCallingAgent, exposes it to a manager CodeAgent as a
 * managed agent, runs the manager on a GDP-doubling question, and then inspects the run's token
 * usage and timing. The manager/child wiring, the child's tool contract and the run inspection
 * are what this recreation exercises.
 *
 * What is substituted, and why: upstream builds `WebSearchTool` and `VisitWebpageTool` against
 * the live web and a live `InferenceClientModel`; here both tools answer the same names and
 * argument shapes from fixed fixtures, and the test scripts both models. That keeps the
 * recreation deterministic with no network and no key while leaving the loop, the executor, the
 * managed-agent bridge and the trace fold real.
 */

/** The question the upstream manager agent answers. */
export const GDP_QUESTION =
  "If the US keeps it 2024 growth rate, how many years would it take for the GDP to double?";

/** The managed agent's name and description, as upstream declares them on the child. */
export const MANAGED_AGENT_NAME = "search_agent";
export const MANAGED_AGENT_DESCRIPTION = "This is an agent that can do web search.";

/** The answer the fixture set supports; the child's scripted final answer is this text. */
export const DOUBLING_ANSWER =
  "At the 2024 growth rate of 2.5%, real GDP doubles in about 29 years (72 / 2.5 = 28.8, the rule of 72).";

interface SearchResult {
  readonly title: string;
  readonly url: string;
  readonly snippet: string;
}

/** Fixed results standing in for the upstream WebSearchTool's live queries. */
const SEARCH_RESULTS: Readonly<Record<string, readonly SearchResult[]>> = {
  "us gdp growth rate 2024": [
    {
      title: "US real GDP grew 2.5% in 2024",
      url: "https://data.example.org/us-gdp-2024",
      snippet:
        "The Bureau of Economic Analysis reports that real GDP grew 2.5 percent in 2024, the same pace as 2023.",
    },
    {
      title: "GDP growth by year, United States",
      url: "https://data.example.org/us-gdp-series",
      snippet: "Annual real GDP growth: 2022 2.1%, 2023 2.5%, 2024 2.5%.",
    },
  ],
  "rule of 72 doubling time": [
    {
      title: "The rule of 72 for doubling time",
      url: "https://data.example.org/rule-of-72",
      snippet: "Doubling time is about 72 divided by the annual growth rate in percent.",
    },
  ],
};

/**
 * The child's search tool: upstream's `WebSearchTool` name and single `query` argument, with
 * canned results instead of a network call. An unknown query gets the same shaped empty answer
 * the live tool would return.
 */
export const webSearch = tool({
  name: "web_search",
  description:
    "Searches the web for a query and returns the matching results as text. Upstream this is " +
    "smolagents' WebSearchTool; this recreation answers from a fixed fixture set.",
  inputSchema: z.object({
    query: z.string().describe("The search query."),
  }),
  execute: ({ query }) => {
    const results = SEARCH_RESULTS[query.trim().toLowerCase()];
    if (results === undefined) return "No results found for " + query + ".";
    return results
      .map((result) => result.title + " - " + result.url + "\n" + result.snippet)
      .join("\n\n");
  },
});

/** Fixed pages standing in for the upstream VisitWebpageTool's live fetches. */
const PAGES: Readonly<Record<string, string>> = {
  "https://data.example.org/us-gdp-2024":
    "US real GDP grew 2.5 percent in 2024, the Bureau of Economic Analysis reported. " +
    "Growth was driven by consumer spending and exports.",
  "https://data.example.org/rule-of-72":
    "The rule of 72 estimates the number of years it takes a quantity to double: divide 72 by the " +
    "annual growth rate in percent. At 2.5 percent, 72 / 2.5 = 28.8 years.",
};

/**
 * The child's page tool: upstream's `VisitWebpageTool` name and `url` argument, with fixed page
 * text instead of an HTTP fetch.
 */
export const visitWebpage = tool({
  name: "visit_webpage",
  description:
    "Visits a webpage and returns its content as text. Upstream this is smolagents' " +
    "VisitWebpageTool; this recreation answers from a fixed fixture set.",
  inputSchema: z.object({
    url: z.string().describe("The URL of the webpage to visit."),
  }),
  execute: ({ url }) => {
    const page = PAGES[url.trim()];
    if (page === undefined) return "Error: no page recorded for " + url + ".";
    return page;
  },
});

/** The two tools the upstream search agent registers, in the same order. */
export const searchAgentTools = [webSearch, visitWebpage] as const;
