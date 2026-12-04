import { z } from "zod";
import { tool } from "@smolagents-ts/core";

/**
 * A recreation of examples/multiple_tools.py: the same seven tool names and signatures, with
 * the HTTP calls replaced by fixed answers so the example is deterministic and needs no key.
 * The tool contracts are the part under test; the transport is what the recreation changes.
 */

const WEATHER: Readonly<
  Record<string, { readonly description: string; readonly celsius: number }>
> = {
  paris: { description: "partly cloudy", celsius: 21 },
  london: { description: "light rain", celsius: 12 },
  tokyo: { description: "clear", celsius: 18 },
};

export const getWeather = tool({
  name: "get_weather",
  description:
    "Get the current weather at the given location using the WeatherStack API. Returns a string describing the current weather at the location.",
  inputSchema: z.object({
    location: z.string().describe("The location (city name)."),
    celsius: z
      .boolean()
      .optional()
      .describe(
        "Whether to return the temperature in Celsius (default is False, which returns Fahrenheit).",
      ),
  }),
  execute: ({ location, celsius }) => {
    const found = WEATHER[location.trim().toLowerCase()];
    if (found === undefined) return "Error: no weather station recorded for " + location + ".";
    const fahrenheit = Math.round((found.celsius * 9) / 5 + 32);
    return (
      "The current weather in " +
      location +
      " is " +
      found.description +
      " with a temperature of " +
      (celsius === true ? found.celsius + " \u00b0C." : fahrenheit + " \u00b0F.")
    );
  },
});

const RATES: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  USD: { EUR: 0.92, GBP: 0.79, JPY: 149.5 },
  EUR: { USD: 1.09, GBP: 0.86, JPY: 162.5 },
  GBP: { USD: 1.27, EUR: 1.16, JPY: 189.0 },
};

export const convertCurrency = tool({
  name: "convert_currency",
  description:
    "Converts a specified amount from one currency to another using the ExchangeRate-API. Returns a string describing the converted amount in the target currency, or an error message if the conversion fails.",
  inputSchema: z.object({
    amount: z.number().describe("The amount of money to convert."),
    from_currency: z.string().describe("The currency code to convert from (e.g., 'USD')."),
    to_currency: z.string().describe("The currency code to convert to (e.g., 'EUR')."),
  }),
  execute: ({ amount, from_currency, to_currency }) => {
    const rate = RATES[from_currency.trim().toUpperCase()]?.[to_currency.trim().toUpperCase()];
    if (rate === undefined) {
      return (
        "Error: Unable to find exchange rate for " + from_currency + " to " + to_currency + "."
      );
    }
    return (
      amount +
      " " +
      from_currency +
      " is equal to " +
      (amount * rate).toFixed(2) +
      " " +
      to_currency +
      "."
    );
  },
});

export const getNewsHeadlines = tool({
  name: "get_news_headlines",
  description:
    "Fetches the top news headlines from the News API for the United States, returning the titles and sources of the top 5 articles as a formatted string.",
  inputSchema: z.object({}),
  execute: () =>
    [
      "Riverside library reopens after renovation - The Daily Ledger",
      "Storm front reaches the coast - Coastal Courier",
      "City council approves the new tram line - Metro Gazette",
      "Local team wins the regional final - The Sports Post",
      "Scientists publish the annual bird survey - Nature Weekly",
    ].join("\n"),
});

export const getJoke = tool({
  name: "get_joke",
  description:
    "Fetches a random joke from the JokeAPI. Returns the joke as a string, or an error message if the joke could not be fetched.",
  inputSchema: z.object({}),
  execute: () => "Why did the developer go broke? Because they used up all their cache.",
});

const OFFSETS: Readonly<Record<string, string>> = {
  "Europe/Paris": "+01:00",
  "Europe/London": "+00:00",
  "Asia/Tokyo": "+09:00",
  "America/New_York": "-05:00",
};

export const getTimeInTimezone = tool({
  name: "get_time_in_timezone",
  description:
    "Fetches the current time for a given location using the World Time API. Returns a string indicating the current time in the specified location, or an error message if the request fails.",
  inputSchema: z.object({
    location: z
      .string()
      .describe("The location to fetch the current time for, formatted as 'Region/City'."),
  }),
  execute: ({ location }) => {
    const offset = OFFSETS[location.trim()];
    if (offset === undefined) return "Error: no time zone recorded for " + location + ".";
    return "The current time in " + location + " is 2026-12-04T20:15:00" + offset + ".";
  },
});

export const getRandomFact = tool({
  name: "get_random_fact",
  description:
    'Fetches a random fact from the "uselessfacts.jsph.pl" API. Returns a string containing the random fact or an error message if the request fails.',
  inputSchema: z.object({}),
  execute: () => "Random Fact: The first computer bug was a moth found in a relay in 1947.",
});

const WIKIPEDIA: Readonly<Record<string, string>> = {
  paris:
    "Paris is the capital and largest city of France, standing on the Seine in the country's north, and home to the Louvre and the Eiffel Tower.",
  london:
    "London, the capital of England and the United Kingdom, is a 21st-century city with history stretching back to Roman times.",
  typescript:
    "TypeScript is a free and open-source high-level programming language created by Microsoft that adds static typing with optional type annotations to JavaScript.",
};

export const searchWikipedia = tool({
  name: "search_wikipedia",
  description:
    "Fetches a summary of a Wikipedia page for a given query. Returns a summary of the Wikipedia page if successful, or an error message if the request fails.",
  inputSchema: z.object({ query: z.string().describe("The search term to look up on Wikipedia.") }),
  execute: ({ query }) => {
    const extract = WIKIPEDIA[query.trim().toLowerCase()];
    if (extract === undefined) return "Error: no Wikipedia summary recorded for " + query + ".";
    return "Summary for " + query + ": " + extract;
  },
});

/** The seven tools in the order the upstream example registers them. */
export const multipleTools = [
  getWeather,
  convertCurrency,
  getNewsHeadlines,
  getJoke,
  getTimeInTimezone,
  getRandomFact,
  searchWikipedia,
] as const;
