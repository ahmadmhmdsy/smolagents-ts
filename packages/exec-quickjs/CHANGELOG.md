# @smolagents-ts/exec-quickjs

## 0.4.0

### Patch Changes

- Updated dependencies [405b0e5]
  - @smolagents-ts/core@0.4.0

## 0.3.0

### Patch Changes

- 1fd5c17: Validate MCP structured content against the declared output schema and ship a per-run QuickJS executor factory.

  `@smolagents-ts/mcp`: an adapted tool with `structuredOutput: true` and an output schema now validates the server's `structuredContent`; a mismatch throws `ToolOutputValidationError` carrying the tool name and the failing value. With no output schema, or with `structuredOutput: false`, the value passes through unchanged.

  `@smolagents-ts/exec-quickjs`: `createQuickJSExecutorFactory(options)` builds a fresh `QuickJSExecutor` per call, and a disposed instance refuses reuse with an `AgentExecutionError` whose message points at the factory.

  `@smolagents-ts/core`: `CodeAgent` accepts a per-run `CodeExecutorFactory` as its `executor`, builds one executor at the start of every run, and disposes it when the run ends.

- Updated dependencies [23a1239]
- Updated dependencies [1fd5c17]
  - @smolagents-ts/core@0.3.0

## 0.2.0

### Patch Changes

- Updated dependencies [0c1e6d8]
- Updated dependencies [50b018d]
- Updated dependencies [0c1e6d8]
  - @smolagents-ts/core@0.2.0

## 0.1.0

### Minor Changes

- The first release of the default executor: `QuickJSExecutor` runs agent-authored
  JavaScript in a QuickJS-WASM realm, bridges awaited host tool calls through the engine's
  job queue, and reports the capability set it actually supports. One realm serves one run
  and is released when the run ends.

### Patch Changes

- Updated dependencies [5b0499b]
- Updated dependencies [4e058d8]
- Updated dependencies [d684e3e]
- Updated dependencies
  - @smolagents-ts/core@0.1.0
