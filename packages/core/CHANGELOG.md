# @smolagents-ts/core

## 0.4.0

### Minor Changes

- 405b0e5: Condensation becomes a configurable, accounted policy. `AgentOptions.condensation` gains absolute or window-ratio triggers (`trigger.softLimitTokens`, `hardLimitTokens`, `softRatio`, `hardRatio`, `windowTokens`, `reserveOutputTokens`), whole-step retention (`retain.keepRecentSteps`, `tailTokens`), a deterministic or built-in model summary, and economics guards (`maxCompactionsPerRun`, `minStepsBetween`, `minRemainingSteps`, `payoff`, `payoffRatio`). A summary's reported usage now enters the run exactly once — it is spent against `RunBudget`, stored on the `CondensationStep`, reported as `RunResult.condensations {count, usage, usageUnknown, cost?, costBasis}`, and carried by `memory.condensed`; a refused attempt emits `memory.condensationSkipped` with its reason, and a summary whose spend cannot repay its saving is skipped by default. The 0.3.0 shape (`softLimit`, `hardLimit`, `keepRecent`, `summarize`, `estimate`) keeps its exact thresholds and count-only fallback, an omitted policy is unchanged, and `ModelCapabilities.contextWindow` is never guessed. New guide: `docs/guides/condensation-budget.md`.

## 0.3.0

### Minor Changes

- 23a1239: A deployment can raise the run-limits ceiling explicitly. `resolveLimitsCeiling(overrides?)` merges any subset of `RunLimits` field-wise over `RUN_LIMITS_CEILING` and validates every value (`RangeError` naming the field). `resolveBudget` and `createBudgetHandle` take that resolved ceiling as their third argument, and `AgentOptions.limitsCeiling` applies it to every run of an agent; a caller-held budget handle is wrapped run-locally so its maxima can only tighten and its counters stay shared and unmutated. The exported default ceiling is unchanged, so an omitted option is byte-identical to today. Cost stays advisory: a route the shipped price table does not price reports `costPricing: unknown` and a dollar cap cannot bind it.

### Patch Changes

- 1fd5c17: Validate MCP structured content against the declared output schema and ship a per-run QuickJS executor factory.

  `@smolagents-ts/mcp`: an adapted tool with `structuredOutput: true` and an output schema now validates the server's `structuredContent`; a mismatch throws `ToolOutputValidationError` carrying the tool name and the failing value. With no output schema, or with `structuredOutput: false`, the value passes through unchanged.

  `@smolagents-ts/exec-quickjs`: `createQuickJSExecutorFactory(options)` builds a fresh `QuickJSExecutor` per call, and a disposed instance refuses reuse with an `AgentExecutionError` whose message points at the factory.

  `@smolagents-ts/core`: `CodeAgent` accepts a per-run `CodeExecutorFactory` as its `executor`, builds one executor at the start of every run, and disposes it when the run ends.

## 0.2.0

### Minor Changes

- 50b018d: Multimodal input. `agent.run` takes a parts array of text, images and audio; a tool hands
  media to the model with `withAttachments`; and `ChatSurface` renders a message's image and
  audio parts, with a visible fallback for missing alt text. Memory holds media by reference
  behind a `MediaStore`, so bytes stay out of events, checkpoints and traces. `content` on
  `ChatMessage` widens to a string or parts: read it with `messageText`.
  `MODEL_ADAPTER_VERSION` is now 2, and version 1 adapters keep working through a shim that
  refuses media.
- 0c1e6d8: Add the plugin host and the built-in monitor on the existing model:response seam (T-75, T-76). The host is public but provisional: decision 0039 keeps its contract open until the 2026-12-15 proof, so consumers should treat it as an experimental surface.

### Patch Changes

- 0c1e6d8: Fix two Gemini-only defects: tool schemas now travel as parametersJsonSchema, and the thoughtSignature is replayed on tool calls. Also price Gemini runs instead of reporting zero cost.

## 0.1.0

### Minor Changes

- The first release of the runtime: `MultiStepAgent` with its ReAct loop, `CodeAgent` and
  `ToolCallingAgent`, schema-first tools, the `CodeExecutor` seam, middleware, the async
  event stream and `AgentSession`, plus the `MockModel` and `ScriptedExecutor` test doubles.
- Multi-agent orchestration with an approval gate: a managed agent runs beside the parent,
  and `withApproval` asks before a tool call executes.
- Durable runs: a `RunStore` checkpoints a run and resumes it after a process restart.
- Observability: `buildTrace` folds an agent event stream into an OpenTelemetry-shaped span
  tree, and `scoreRun` checks a completed run against a transcript's expectations.
- Session persistence: a session `checkpoint` continues the agent's memory across turns.
- Guardrails and output schemas: `AgentOptions.guardrails` are the tripwires checked during
  a run, and `AgentOptions.outputSchema` validates the final answer before a run returns it.

### Patch Changes

- A run now releases its executor: `releaseResources` fires when the run ends, when it fails,
  and when a reader stops early, and `CodeAgent` uses it to dispose what it started.
- A code step that throws hands the model the executor's error message rather than an empty
  observation, so the next turn can react to what went wrong.
- The session snapshot gained a planning lane, which a reader can follow while the planning
  step is still streaming.
- A `ToolCallingAgent` without an `outputSchema` now offers `final_answer` on the request.
  Before this a real provider had no way to finish such a run, and it ended at `maxSteps`.
