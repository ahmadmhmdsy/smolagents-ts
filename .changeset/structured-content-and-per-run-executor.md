---
"@smolagents-ts/core": patch
"@smolagents-ts/exec-quickjs": patch
"@smolagents-ts/mcp": patch
---

Validate MCP structured content against the declared output schema and ship a per-run QuickJS executor factory.

`@smolagents-ts/mcp`: an adapted tool with `structuredOutput: true` and an output schema now validates the server's `structuredContent`; a mismatch throws `ToolOutputValidationError` carrying the tool name and the failing value. With no output schema, or with `structuredOutput: false`, the value passes through unchanged.

`@smolagents-ts/exec-quickjs`: `createQuickJSExecutorFactory(options)` builds a fresh `QuickJSExecutor` per call, and a disposed instance refuses reuse with an `AgentExecutionError` whose message points at the factory.

`@smolagents-ts/core`: `CodeAgent` accepts a per-run `CodeExecutorFactory` as its `executor`, builds one executor at the start of every run, and disposes it when the run ends.
