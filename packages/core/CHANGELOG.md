# @smolagents-ts/core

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
