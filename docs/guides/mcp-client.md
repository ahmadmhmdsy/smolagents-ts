# Guide — connect an MCP server

**Contract**

- **Role:** turn an MCP server's tools into this port's `Tool[]`, over Streamable HTTP or a
  subprocess, and know what trusting that server means.
- **Mutability:** rewrite in place.
- **Read when:** a tool you need already exists as an MCP server, or a service exposes one.
- **Update when:** the client's parameters, the trust acknowledgement, or a transport changes.

- **Tested by:** [`packages/mcp/test/tools.test.ts`](../../packages/mcp/test/tools.test.ts),
  [`packages/mcp/test/stdio-transport.test.ts`](../../packages/mcp/test/stdio-transport.test.ts)
  and [`packages/mcp/test/client.test.ts`](../../packages/mcp/test/client.test.ts). The stdio
  program below is the pair the transport test spawns and drives.
- **Last checked against the code:** 2026-12-04.

## The short answer

The package is not carried by the facade, because its stdio transport is Node-only:

    npm install smolagents-ts @smolagents-ts/mcp

| what you have                           | what you call                                                    | lifecycle                                                   |
| --------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------- |
| a Streamable HTTP server                | `withMCPClient([{ url }], async (tools) => …)`                   | connects, runs your callback, disconnects even if it throws |
| a subprocess server                     | `stdioClient({ command, args })` from `@smolagents-ts/mcp/stdio` | you call `disconnect()` in a `finally`                      |
| several servers, or a long-lived client | `MCPClient.create([...])`                                        | you own the lifecycle                                       |
| a one-shot listing                      | `mcpTools([...], { trustRemoteCode: true })`                     | connects, lists and disconnects before it returns           |

Every server's tools execute code on the machine that runs your program — or on the server's,
which you do not control. `mcpTools` therefore refuses to load anything until you pass
`trustRemoteCode: true`, which is upstream's acknowledgement: you trust this server, as it will
execute code on your local machine.

## A Streamable HTTP server

From `withMCPClient`'s case in `packages/mcp/test/tools.test.ts`; the fixture's
`transportFactory` is left out, which is the default HTTP transport:

```ts
import { CodeAgent } from "smolagents-ts";
import { withMCPClient } from "@smolagents-ts/mcp";

const answer = await withMCPClient([{ url: "http://localhost:8000/mcp" }], async (tools) => {
  const agent = new CodeAgent({ model, executor, tools });
  return (await agent.run("Summarise what this server can do.")).output;
});
```

The callback receives `Tool[]` and the live `MCPClient`. Its return value is the helper's
return value, so a run that needs the server's tools for its whole duration is one call.

## A subprocess server, end to end

This is the pair the stdio transport test runs: a real `node` process speaking newline-delimited
JSON-RPC on stdin and stdout, and the client spawning it. The test keeps the server inline in
`-e`; here it is a file so you can run it unchanged.

```js
// server.mjs
let buffer = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buffer += chunk;
  for (;;) {
    const index = buffer.indexOf("\n");
    if (index === -1) break;
    const line = buffer.slice(0, index);
    buffer = buffer.slice(index + 1);
    if (line.trim() === "") continue;
    const request = JSON.parse(line);
    process.stderr.write("saw " + request.method + "\n");
    if (!("id" in request)) continue;
    const result =
      request.method === "initialize"
        ? {
            protocolVersion: "2025-11-25",
            capabilities: { tools: {} },
            serverInfo: { name: "inline", version: "1" },
          }
        : request.method === "tools/list"
          ? {
              tools: [
                {
                  name: "echo",
                  description: "Echo.",
                  inputSchema: { type: "object", properties: { text: { type: "string" } } },
                },
              ],
            }
          : { content: [{ type: "text", text: "piped" }] };
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: request.id, result }) + "\n");
  }
});
```

```js
// client.mjs
import { noopLogger } from "smolagents-ts";
import { stdioClient } from "@smolagents-ts/mcp/stdio";

const client = await stdioClient({
  command: process.execPath,
  args: ["server.mjs"],
});
try {
  const tools = await client.getTools();
  const result = await tools[0].execute(
    { text: "anything" },
    {
      signal: new AbortController().signal,
      fetch: globalThis.fetch,
      callId: "call-1",
      stepIndex: 0,
      logger: noopLogger,
    },
  );
  console.log(result);
} finally {
  client.disconnect();
}
```

Run it with `node client.mjs` from the directory holding both files. It prints `piped`, the
server's answer to the tool call. Point `command` at an interpreter and put the server's entry in
`args`: a command a terminal accepts is not always one a spawn can start, so a package manager's
shim is the wrong value.

`stdioClient` also accepts `logger`, `requestTimeoutMs`, `maxListPages`, `structuredOutput`,
`onNotification` and `transportFactory`. The transport it builds with the test's defaults is
refused for an HTTP parameter, and the HTTP default is refused for a stdio parameter: the root
entry must not reach `node:child_process`, so each transport is explicit about what it can start.

## Use the tools in an agent

The helper's tools are ordinary `Tool[]`, so they go in `tools: [...]` like any other, and the
agent's executor bridges them into generated code. Hooks, guardrails and the approval gate apply
to them the same way — a server's tool is not a hosted tool; it runs in your process, through
your transport.

For a listing you keep, remember that `mcpTools` has already disconnected when it returns: it is
for a snapshot of the specs, not for calling later. A tool you intend to call needs
`withMCPClient` around the work, or the manual lifecycle.

## Limits

- The legacy HTTP+SSE transport is refused by name; only Streamable HTTP ships. A server that
  needs the old transport needs a transport you supply.
- The OAuth-protected HTTP flow and resumption are not implemented; a server that requires them
  needs a caller-supplied transport, and the transport seam is structurally compatible with the
  official SDK's.
- Two servers that expose a tool with the same name are refused rather than merged. Names that
  are not valid JavaScript identifiers are sanitised for the guest while the server's own name
  is kept for `tools/call`.
- A tool whose input schema cannot be represented is left out of the listing with a logged
  warning rather than advertised with a permissive schema.
- The client speaks published protocol revisions from `2024-11-05` through `2025-11-25`; a
  server that answers an unknown revision is refused, naming both sides.
- This guide does not cover building a server, only connecting to one.

## Next step

[Where behaviour belongs](where-behaviour-belongs.md) if the server's tools need a policy or a
hook around them, and [the MCP README](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/packages/mcp/README.md)
for the full option list.
