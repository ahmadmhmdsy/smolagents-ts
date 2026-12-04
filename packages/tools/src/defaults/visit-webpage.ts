import { tool, type Tool } from "@smolagents-ts/core";
import { z } from "zod";
import { htmlToText } from "../html.js";
import { fetchPinned, isNodeRuntime, resolveNodeHosts } from "./node-fetch.js";

export interface VisitWebpageToolOptions {
  /** Overrides the context's fetch; a test injects one. */
  fetch?: typeof globalThis.fetch;
  /** The most characters returned. Defaults to 20000. */
  maxChars?: number;
  /** The most bytes of the body read before the rest is dropped. Defaults to 5 MiB. */
  maxBytes?: number;
  /**
   * Lets the tool reach loopback, link-local and private addresses, and leaves redirects to
   * the fetch. Off by default, because a model picks the URL and a page it reads can steer it.
   * Turning it on skips the resolved-address check as well as the URL one.
   */
  allowPrivateNetwork?: boolean;
  /**
   * Resolves a hostname to the addresses a connection would use. The Node default path supplies
   * one through DNS; a test injects one. When set, every answer is checked for a private,
   * loopback, link-local or metadata address before anything connects, and the Node default path
   * pins the checked address so a second DNS answer cannot steer the socket. A browser or an
   * injected fetch has no address override: there the check narrows the rebinding window but does
   * not close it, so the deployment's egress filter stays the remaining guard.
   */
  resolve?: (hostname: string) => Promise<readonly string[]>;
  name?: string;
  description?: string;
}

const TRUNCATED = "\n\n[truncated]";
const DEFAULT_MAX_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECTS = 5;
const REDIRECTS: ReadonlySet<number> = new Set([301, 302, 303, 307, 308]);

/** How one visited page reaches the network, and whether the connection can be pinned. */
interface PageTransport {
  readonly fetch: typeof globalThis.fetch;
  readonly resolve: ((hostname: string) => Promise<readonly string[]>) | undefined;
  readonly pin: boolean;
  readonly maxBytes: number;
}
const LOCAL_NAME = /(?:^|\.)(?:localhost|local|internal)$/;
/** An IPv4 address carried in IPv6: mapped, compatible, or the NAT64 prefix. */
const EMBEDDED_V4 = /^(?:::(?:ffff:)?|64:ff9b::)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/;

function isPrivateV4(octets: readonly number[]): boolean {
  const [a = 0, b = 0] = octets;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

function isPrivateV6(host: string): boolean {
  if (host === "::" || host === "::1") return true;
  if (/^f[cd]/.test(host) || /^fe[89ab]/.test(host) || /^fe[c-f]/.test(host)) return true;
  const embedded = EMBEDDED_V4.exec(host);
  if (embedded === null) return false;
  const high = Number.parseInt(embedded[1] ?? "0", 16);
  const low = Number.parseInt(embedded[2] ?? "0", 16);
  return isPrivateV4([high >> 8, high & 255, low >> 8, low & 255]);
}

/** Reads the host the URL parser normalised, so a decimal or hex address is already dotted. */
function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (host.startsWith("[")) return isPrivateV6(host.slice(1, -1));
  if (/^[0-9.]+$/.test(host)) return isPrivateV4(host.split(".").map(Number));
  return LOCAL_NAME.test(host);
}

/** An address the fetch must not reach without an explicit opt-in. */
function isPrivateAddress(address: string): boolean {
  const host = address.toLowerCase();
  if (host.includes(":")) return isPrivateV6(host);
  // A value this file cannot read is refused rather than trusted.
  if (!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return true;
  return isPrivateV4(host.split(".").map(Number));
}

/** The address a URL names directly, so no DNS answer is involved. */
function literalAddress(hostname: string): string | undefined {
  const host = hostname.toLowerCase();
  if (host.startsWith("[")) return host.slice(1, -1);
  return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) ? host : undefined;
}

/**
 * The addresses one hop may connect to. A literal address needs no resolver. A name is resolved
 * once and every answer is checked before anything connects: a public name that answers with a
 * private, loopback, link-local or metadata address is the rebinding this guard exists to stop.
 */
async function checkedAddresses(
  url: URL,
  resolve: PageTransport["resolve"],
  allowPrivateNetwork: boolean,
): Promise<readonly string[] | undefined> {
  const literal = literalAddress(url.hostname);
  if (literal !== undefined) return [literal];
  if (resolve === undefined) return undefined;
  const addresses = await resolve(url.hostname);
  if (addresses.length === 0) {
    throw new Error("visit_webpage could not resolve " + url.hostname + " to any address.");
  }
  if (!allowPrivateNetwork) {
    for (const address of addresses) {
      if (isPrivateAddress(address)) {
        throw new Error(
          "visit_webpage does not fetch " +
            url.hostname +
            ": it resolves to a private or local address (" +
            address +
            "). Pass allowPrivateNetwork to allow it.",
        );
      }
    }
  }
  return addresses;
}

/** A model picks the URL, so only a web page is fetched: never file:, data: or the like. */
function webUrl(raw: string, allowPrivateNetwork: boolean): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("visit_webpage needs an absolute http(s) URL, not " + JSON.stringify(raw));
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("visit_webpage only fetches http(s) URLs, not " + url.protocol);
  }
  if (!allowPrivateNetwork && isPrivateHost(url.hostname)) {
    throw new Error(
      "visit_webpage does not fetch a private or local address: " +
        url.hostname +
        ". Pass allowPrivateNetwork to allow it.",
    );
  }
  return url;
}

/**
 * Fetches the page and follows redirects here rather than in fetch, because a public page can
 * redirect to a private address: every hop repeats the literal check and, when the transport can
 * pin, the resolve-and-check before it connects.
 */
async function fetchPage(
  transport: PageTransport,
  url: string,
  signal: AbortSignal | undefined,
  allowPrivateNetwork: boolean,
): Promise<Response> {
  let target = webUrl(url, allowPrivateNetwork);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const addresses = await checkedAddresses(target, transport.resolve, allowPrivateNetwork);
    const response =
      transport.pin && addresses !== undefined
        ? await fetchPinned({
            url: target,
            addresses,
            maxBytes: transport.maxBytes,
            ...(signal === undefined ? {} : { signal }),
          })
        : await transport.fetch(target.href, {
            headers: { accept: "text/html" },
            redirect: allowPrivateNetwork ? "follow" : "manual",
            ...(signal === undefined ? {} : { signal }),
          });
    // A browser hides a manual redirect's status and location, so it cannot be checked.
    if (response.type === "opaqueredirect") {
      throw new Error(
        "Visiting " +
          url +
          " redirected, and this fetch hides where to. Pass allowPrivateNetwork to follow it.",
      );
    }
    const location = REDIRECTS.has(response.status) ? response.headers.get("location") : null;
    if (location === null) return response;
    await response.body?.cancel().catch(() => undefined);
    target = webUrl(new URL(location, target).href, allowPrivateNetwork);
  }
  throw new Error("Visiting " + url + " redirected more than " + String(MAX_REDIRECTS) + " times.");
}

/** Reads at most `maxBytes` of the body and cancels the rest, so a huge page cannot exhaust memory. */
async function readCapped(response: Response, maxBytes: number): Promise<string> {
  if (response.body === null) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let read = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const room = maxBytes - read;
      const chunk = value.byteLength > room ? value.subarray(0, room) : value;
      read += chunk.byteLength;
      text += decoder.decode(chunk, { stream: true });
      if (read >= maxBytes) {
        await reader.cancel().catch(() => undefined);
        break;
      }
    }
  } finally {
    reader.releaseLock();
  }
  return text + decoder.decode();
}

/** Fetches a page and answers with its readable text, so a model reads words and not markup. */
export function visitWebpageTool(options: VisitWebpageToolOptions = {}): Tool<z.ZodType, string> {
  const maxChars = options.maxChars ?? 20000;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  return tool({
    name: options.name ?? "visit_webpage",
    description:
      options.description ?? "Visits a webpage at the given URL and returns its content as text.",
    inputSchema: z.object({
      url: z.string().describe("The URL of the webpage to visit."),
    }),
    execute: async ({ url }, ctx) => {
      // The pinned transport is the Node default path: it can connect to the address the guard
      // checked. A browser has no DNS access, and an injected fetch has no address override, so
      // both keep the literal check and the deployment's own egress policy is the rest.
      const pin = options.fetch === undefined && ctx.fetch === globalThis.fetch && isNodeRuntime();
      const transport: PageTransport = {
        fetch: options.fetch ?? ctx.fetch,
        resolve: options.resolve ?? (pin ? resolveNodeHosts : undefined),
        pin,
        maxBytes,
      };
      const response = await fetchPage(
        transport,
        url,
        ctx.signal,
        options.allowPrivateNetwork ?? false,
      );
      if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        throw new Error("Visiting " + url + " failed with status " + String(response.status));
      }
      const text = htmlToText(await readCapped(response, maxBytes));
      return text.length <= maxChars ? text : text.slice(0, maxChars) + TRUNCATED;
    },
  });
}
