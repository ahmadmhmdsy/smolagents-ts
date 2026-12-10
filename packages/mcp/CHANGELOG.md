# @smolagents-ts/mcp

## 0.1.3

### Patch Changes

- Updated dependencies [405b0e5]
  - @smolagents-ts/core@0.4.0

## 0.1.2

### Patch Changes

- 1fd5c17: Validate MCP structured content against the declared output schema and ship a per-run QuickJS executor factory.

  `@smolagents-ts/mcp`: an adapted tool with `structuredOutput: true` and an output schema now validates the server's `structuredContent`; a mismatch throws `ToolOutputValidationError` carrying the tool name and the failing value. With no output schema, or with `structuredOutput: false`, the value passes through unchanged.

  `@smolagents-ts/exec-quickjs`: `createQuickJSExecutorFactory(options)` builds a fresh `QuickJSExecutor` per call, and a disposed instance refuses reuse with an `AgentExecutionError` whose message points at the factory.

  `@smolagents-ts/core`: `CodeAgent` accepts a per-run `CodeExecutorFactory` as its `executor`, builds one executor at the start of every run, and disposes it when the run ends.

- Updated dependencies [23a1239]
- Updated dependencies [1fd5c17]
  - @smolagents-ts/core@0.3.0

## 0.1.1

### Patch Changes

- Updated dependencies [0c1e6d8]
- Updated dependencies [50b018d]
- Updated dependencies [0c1e6d8]
  - @smolagents-ts/core@0.2.0

## 0.1.0

### Minor Changes

- A stdio server now starts with a short safe environment plus its `env`, not this process's whole environment; pass what a server needs in `env`. The HTTP transport refuses an Authorization header over plain http to a remote host unless `allowInsecureAuthorization` is set, caps responses with `maxResponseBytes`, and takes an optional `timeoutMs`.

- a41578f: Add the second v1.5 module: the MCP client.

  `@smolagents-ts/mcp` speaks JSON-RPC 2.0 over a transport seam, ships Streamable
  HTTP and stdio transports, and turns an MCP server's tools into this port's
  `Tool[]` through `MCPClient`, `withMCPClient` and `mcpTools`.
