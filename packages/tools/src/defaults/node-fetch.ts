/**
 * The pinned fetch behind the visit_webpage guard on Node's default path.
 *
 * The WHATWG fetch API accepts no address override, so a guard that resolves a hostname and
 * checks the addresses it got leaves a window: the fetch resolves the name again, and a second
 * DNS answer can point the socket at a private address (a rebinding). This module closes that
 * window by handing the addresses the guard checked to the socket itself.
 *
 * Nothing here is imported statically: every Node module is reached through a computed
 * specifier, so a browser bundle never follows a `node:` import. `isNodeRuntime` gates the path.
 */

/** The piece of `node:dns/promises` this file uses. */
interface DnsPromises {
  lookup(hostname: string, options: { all: true }): Promise<readonly { address: string }[]>;
}

/** A response as far as this file reads it — `http.IncomingMessage` at runtime. */
interface NodeIncomingMessage extends AsyncIterable<Uint8Array> {
  readonly statusCode?: number;
  readonly statusMessage?: string;
  readonly headers: Record<string, string | string[] | undefined>;
  destroy(): void;
}

/** A request as far as this file uses it — `http.ClientRequest` at runtime. */
interface NodeRequest {
  on(event: "error", listener: (error: Error) => void): NodeRequest;
  end(): void;
}

interface NodeRequestOptions {
  method: string;
  hostname: string;
  port?: string;
  path: string;
  headers: Record<string, string>;
  signal?: AbortSignal;
  lookup: (
    hostname: string,
    options: { all?: boolean },
    callback: (error: Error | null, address: unknown, family?: number) => void,
  ) => void;
}

/** The one method this file calls on `node:http` or `node:https`. */
interface NodeTransport {
  request(
    options: NodeRequestOptions,
    listener: (response: NodeIncomingMessage) => void,
  ): NodeRequest;
}

/** The synchronous decoders this file may need when a server ignores `accept-encoding: identity`. */
interface ZlibModule {
  gunzipSync(buffer: Uint8Array, options?: { maxOutputLength?: number }): Uint8Array;
  inflateSync(buffer: Uint8Array, options?: { maxOutputLength?: number }): Uint8Array;
  brotliDecompressSync(buffer: Uint8Array, options?: { maxOutputLength?: number }): Uint8Array;
}

/** What the guard hands the pinned transport: the checked URL, its checked addresses, its budget. */
export interface PinnedFetchRequest {
  readonly url: URL;
  readonly addresses: readonly string[];
  readonly signal?: AbortSignal;
  readonly maxBytes: number;
}

/**
 * Load a Node module by a computed specifier. A static `node:` import would be bundled into the
 * browser build of this isomorphic package; a computed one is left for the runtime that has it.
 */
function nodeModule(name: "http" | "https" | "zlib" | "dns/promises"): Promise<unknown> {
  const specifier = "node:" + name;
  return import(/* @vite-ignore */ specifier);
}

/** Whether the process running this module is Node, where a pinned socket is possible. */
export function isNodeRuntime(): boolean {
  const candidate = globalThis as { process?: { versions?: { node?: string } } };
  return typeof candidate.process?.versions?.node === "string";
}

/** Resolve a hostname the way the process would connect: every address, in the system's order. */
export async function resolveNodeHosts(hostname: string): Promise<readonly string[]> {
  const dns = (await nodeModule("dns/promises")) as DnsPromises;
  const records = await dns.lookup(hostname, { all: true });
  return records.map((record) => record.address);
}

function addressFamily(address: string): number {
  return address.includes(":") ? 6 : 4;
}

function responseHeaders(raw: NodeIncomingMessage["headers"]): Headers {
  const headers = new Headers();
  for (const [name, value] of Object.entries(raw)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) for (const one of value) headers.append(name, one);
    else headers.set(name, value);
  }
  return headers;
}

/** Decode a body the server compressed anyway, bounded so a compressed bomb cannot expand past the cap. */
async function decodeBody(
  body: Uint8Array,
  encoding: string,
  maxBytes: number,
): Promise<Uint8Array> {
  const kind = encoding.trim().toLowerCase();
  if (kind === "" || kind === "identity") return body;
  const zlib = (await nodeModule("zlib")) as ZlibModule;
  const limit = { maxOutputLength: maxBytes };
  if (kind === "gzip" || kind === "x-gzip") return zlib.gunzipSync(body, limit);
  if (kind === "deflate") return zlib.inflateSync(body, limit);
  if (kind === "br") return zlib.brotliDecompressSync(body, limit);
  throw new Error("visit_webpage cannot decode a response compressed as " + JSON.stringify(kind));
}

/**
 * Fetch `request.url` by connecting to the address the guard checked, while presenting the URL's
 * own hostname in the Host header and, for https, in SNI. The body is read up to `maxBytes` and
 * returned as a standard `Response`; redirects are left to the caller, which checks each hop.
 */
export async function fetchPinned(request: PinnedFetchRequest): Promise<Response> {
  const transport = (await nodeModule(
    request.url.protocol === "https:" ? "https" : "http",
  )) as NodeTransport;
  const first = request.addresses[0];
  if (first === undefined) {
    throw new Error("visit_webpage resolved no address for " + request.url.hostname);
  }
  const options: NodeRequestOptions = {
    method: "GET",
    hostname: request.url.hostname,
    path: request.url.pathname + request.url.search,
    headers: { accept: "text/html", "accept-encoding": "identity" },
    // These are the addresses the guard checked. Answering every one keeps Node's own
    // happy-eyeballs fallback inside the approved set; it never resolves the name again.
    lookup: (_hostname, lookupOptions, callback) => {
      if (lookupOptions?.all === true) {
        const all = request.addresses.map((address) => ({
          address,
          family: addressFamily(address),
        }));
        callback(null, all);
        return;
      }
      callback(null, first, addressFamily(first));
    },
  };
  if (request.url.port !== "") options.port = request.url.port;
  if (request.signal !== undefined) options.signal = request.signal;

  const response = await new Promise<NodeIncomingMessage>((resolve, reject) => {
    const outgoing = transport.request(options, resolve);
    outgoing.on("error", reject);
    outgoing.end();
  });

  const status = response.statusCode ?? 0;
  if (status < 200 || status > 599) {
    response.destroy();
    throw new Error("visit_webpage got no HTTP status from " + request.url.href);
  }

  const chunks: Uint8Array[] = [];
  let total = 0;
  for await (const chunk of response) {
    chunks.push(chunk);
    total += chunk.byteLength;
    if (total >= request.maxBytes) break;
  }
  // A body that reached the cap is not read to the end, so the socket is closed here.
  if (total >= request.maxBytes) response.destroy();

  const joined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const encoding = response.headers["content-encoding"];
  const decoded = await decodeBody(
    joined,
    Array.isArray(encoding) ? "" : (encoding ?? ""),
    request.maxBytes,
  );
  // BodyInit wants a view over an ArrayBuffer, and zlib may hand back a view into a shared pool, so
  // copy into a buffer this response owns.
  const body = new Uint8Array(decoded.byteLength);
  body.set(decoded);
  return new Response(body.buffer, {
    status,
    statusText: response.statusMessage ?? "",
    headers: responseHeaders(response.headers),
  });
}
