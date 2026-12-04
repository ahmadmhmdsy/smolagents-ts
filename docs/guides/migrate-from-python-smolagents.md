# Guide — coming from Python smolagents

**Contract**

- **Role:** a map from upstream `smolagents`' names and habits onto this port's names, plus the
  divergences that are deliberate so you do not re-add them.
- **Mutability:** rewrite in place.
- **Read when:** you are porting a snippet, a tool or an example from upstream's documentation,
  or you wonder why a familiar name is missing.
- **Update when:** the public surface, an adapter's name, or a recorded divergence changes.

- **Tested by:** the mapping names the code, and every name below is exported by the package it
  names; there is no runnable block because the guide has nothing to execute. The file-by-file
  provenance is [`docs/attribution.md`](../attribution.md).
- **Last checked against the code:** 2026-12-04.

## The short answer

This is a port, not a wrapper: the loop, the step kinds and most of the vocabulary were kept,
and the language changed. Upstream's code-as-action is **JavaScript run in QuickJS-WASM**, not
Python; the API is **ESM, promises and Zod** rather than synchronous Python and type hints; and
there is no Hub-facing surface. A snippet that imports `smolagents` needs its imports,
its decorators and its awaits translated, not just renamed.

## Names

### Agents and options

| upstream                         | here                                                                                                        |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `CodeAgent`                      | `CodeAgent`                                                                                                 |
| `ToolCallingAgent`               | `ToolCallingAgent`                                                                                          |
| `MultiStepAgent`                 | no separate public base class; `CodeAgent` and `ToolCallingAgent` are the two loops and share their options |
| `max_steps`                      | `maxSteps` (default 20)                                                                                     |
| `planning_interval`              | `planningInterval` (default 0, planning off)                                                                |
| `custom_instructions`            | `customInstructions`                                                                                        |
| `verbosity_level`                | `verbosityLevel` on the CLI; the agent reports through events and a logger                                  |
| `managed_agents=[...]`           | `managedAgents: [{ name, description, agent }]`                                                             |
| `model=`                         | `model: Model` (required)                                                                                   |
| `tools=[...]`                    | `tools: Tool[]`, or a `ToolRegistry` from `@smolagents-ts/tools`                                            |
| `stream=True`                    | `agent.stream(task)`, which yields typed `AgentEvent`s                                                      |
| `run(task)` returning the answer | `await agent.run(task)`, then `result.output`                                                               |

### Tools

| upstream                       | here                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------- |
| `@tool` on a typed function    | `tool({ name, description, inputSchema, execute })` with a Zod schema                 |
| `Tool` subclass with `to_dict` | the `Tool` interface with `toSpec`                                                    |
| `DuckDuckGoSearchTool`         | `duckDuckGoSearchTool` from `@smolagents-ts/tools`                                    |
| `VisitWebpageTool`             | `visitWebpageTool` from `@smolagents-ts/tools`                                        |
| `ToolCollection`               | `ToolCollection` from `@smolagents-ts/tools`; `authorized_imports` has no counterpart |
| `ToolCollection.from_mcp`      | `withMCPClient` / `mcpTools` in `@smolagents-ts/mcp`                                  |
| `MCPClient`                    | `MCPClient.create(...)`; the constructor is private                                   |

### Models

| upstream               | here                                                                             |
| ---------------------- | -------------------------------------------------------------------------------- |
| `InferenceClientModel` | `HuggingFaceModel`                                                               |
| `OpenAIServerModel`    | `OpenAICompatibleModel`                                                          |
| `LiteLLMModel`         | no adapter; the CLI refuses the name rather than folding it onto another adapter |
| `TransformersModel`    | no adapter; refused by name for the same reason                                  |
| `get_model(...)`       | the adapter is chosen in your code; the CLI's `loadModel` maps its flags         |

Adapters are versioned and the old contract keeps working through a deprecation window
([decision 0043](../09-decisions/0043-the-adapter-contract-version-carries-a-deprecation-window.md));
`upgradeModelAdapter` is the shim a v1 adapter goes through.

### Execution and memory

| upstream                                                                    | here                                                                                           |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `LocalPythonExecutor` / `PythonInterpreter`                                 | `QuickJSExecutor` for JavaScript (the default); `PyodideExecutor` for Python                   |
| `E2BExecutor`, `DockerExecutor`                                             | `RemoteExecutor` with the `e2b`, `docker` or `process` backend in `@smolagents-ts/exec-remote` |
| `AgentMemory`, `ActionStep`, `PlanningStep`, `TaskStep`, `SystemPromptStep` | same names in the core                                                                         |
| `RunResult`                                                                 | the result of `run()`: `.output` is the answer, and a parked run adds `.pending`               |

### Errors

Upstream's exceptions are typed classes here, which means a caller checks `instanceof` instead
of reading a message. The common ones:

| upstream                  | here                                                                                    |
| ------------------------- | --------------------------------------------------------------------------------------- |
| `AgentMaxStepsError`      | `AgentMaxStepsError`                                                                    |
| `AgentParsingError`       | `AgentParsingError`                                                                     |
| `AgentGenerationError`    | `AgentGenerationError`                                                                  |
| `AgentExecutionError`     | `AgentExecutionError`                                                                   |
| `AgentToolCallError`      | `AgentToolCallError`                                                                    |
| `AgentToolExecutionError` | `AgentExecutionError`'s tool path, plus `ToolTimeoutError` and `ToolApprovalError`      |
| `AgentError`              | `AgentError` (the base class)                                                           |
| no counterpart            | `AgentBudgetExceededError`, `AgentGuardrailError`, the `Run*` refusals, `MCP*` refusals |

### Interfaces and CLI

| upstream                           | here                                                                                                      |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `GradioUI`                         | `@smolagents-ts/react` primitives and `@smolagents-ts/react-ui` styled layers                             |
| `smolagent` CLI                    | `@smolagents-ts/cli`, same bin name; upstream's flags are mapped, and `--version` is this port's addition |
| `push_to_hub`, Hub telemetry       | not ported; nothing here talks to the Hub                                                                 |
| Hub-hosted prompts and Space tools | not ported; prompts are checked in, and Space tools have no counterpart                                   |

## What is deliberately different

| difference                                                              | why, and where the record is                                                                                                                                                              |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| the action language is JavaScript                                       | the executor seam's default is QuickJS; Python is the Pyodide executor, not the default                                                                                                   |
| tool schemas are Zod, and tool arguments are validated before `execute` | type hints are not available at runtime, so the schema is the contract                                                                                                                    |
| everything asynchronous                                                 | the executor bridge, model adapters and stores are promise-based; a `run` is awaited, and an executor is disposed in a `finally`                                                          |
| no `authorized_imports` allow-list                                      | the sandbox boundary is the QuickJS realm, not a Python import policy; the CLI accepts `--imports` only for argument compatibility                                                        |
| no Hub download of prompts or tools                                     | prompts are checked in and translated; a run does not fetch code from the Hub ([decision 0014](../09-decisions/0014-internal-packages-stay-implementation.md) keeps the surface explicit) |
| media and pixels are not guardrail-visible                              | guardrails read text; media has its own path ([decision 0034](../09-decisions/0034-multimodal-input-is-in-and-scheduled.md))                                                              |
| the MCP client is hand-rolled                                           | no `@modelcontextprotocol/sdk` dependency for the transport ([decision 0015](../09-decisions/0015-mcp-client-shape.md))                                                                   |

## Porting a snippet, in order

1. Install the facade (`npm install smolagents-ts`) and import from it rather than from the
   internal packages.
2. Replace every `@tool` with `tool()` and give it a Zod `inputSchema`.
3. Give a `CodeAgent` an executor: `new QuickJSExecutor()` (dispose it), or the Pyodide
   executor for Python.
4. `await agent.run(task)` and read `result.output`; `print` inside generated code is a log
   the next step observes.
5. Pick a model adapter and pass it in; the key comes from the environment, never from the page.
6. If the snippet relies on `authorized_imports`, a Gradio UI, or a Hub download, rewrite that
   part rather than porting it — each is absent by design.

## Limits

- The map is written against upstream commit `96f33fa` (v1.27.0.dev0, 2026-10-06), the pinned
  revision in [`docs/attribution.md`](../attribution.md). A newer upstream may name something
  that does not exist here.
- This guide maps the public surface; the file-by-file provenance, including modules replaced
  rather than ported, is the attribution table.
- There is no compatibility layer of deprecated aliases: an upstream name that has no row above
  is not exported, and a wrong import fails rather than silently taking another path.

## Next step

[Build your first agent](first-agent.md), then [connect an MCP server](mcp-client.md) if the
upstream snippet used one.
