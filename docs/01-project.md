# 01 — Project specification

**Contract**

- **Role:** spec — what we are building and why.
- **Mutability:** approval-only. Changes require the owner's decision.
- **Read when:** before any feature, architecture, or scope work.
- **Update when:** the owner approves a spec change. Then append a revision
  entry at the bottom; never silently rewrite history.

---

## Purpose

`smolagents-ts` is an unofficial TypeScript agent library in which the agent's
action is a program, for people who build agents in Node, in a browser tab, in
Bun or in Deno.

## Problem

The reference implementation it follows, Hugging Face `smolagents`, is Python
only. A JavaScript team that wants the same idea has to re-derive the loop, the
prompt semantics and the step vocabulary from scratch, and silently loses the
fidelity guarantees that make upstream's behaviour predictable.

Three parts are hard to get right independently:

- TypeScript types are erased at runtime, so a tool's contract needs a runtime
  representation. This project uses `zod` with Standard Schema compatibility
  rather than decorators, reflection or a compiler plugin.
- Most JavaScript agent libraries assume Node, which makes a browser tab a
  rewrite instead of a target.
- A run is not a chat. Upstream's UI renders typed steps, and a chat transcript
  cannot be reconstructed into one after the fact.

## Users and consumers

| Consumer                                                    | What they need from this project                                                                               |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| an application developer in Node or a bundler-based web app | one package whose `CodeAgent` runs a model-generated program against declared tools and returns a typed result |
| a React developer building a run inspector                  | L2 hooks and L3 headless primitives over `AgentSession`, with no React dependency inside the core              |
| someone porting from upstream `smolagents`                  | the upstream class, step and error vocabulary, and prompts re-authored rule by rule                            |
| a contributor to this repository                            | a contract to build against: the design record, the plans, and one command that proves a change                |

## Scope — in

- The v1 sub-projects S0 to S6 and S1.5 of the design record: foundations, core
  runtime, model layer, tool system, code execution, React layer, distribution.
- One isomorphic library, published as `@smolagents-ts/core` plus the model,
  tool, executor and React layers.
- Python code execution as an optional executor: `@smolagents-ts/exec-pyodide`
  runs agent-authored Python on WASM CPython, in-process on Node and in a page,
  beside the QuickJS default (decisions 0016 and 0041).
- Isomorphic execution: the ECMA-262 language plus the ECMA-429 minimum common
  web API subset, so the same code runs on Node, Bun, Deno and a browser.
- Fidelity to upstream vocabulary and prompt semantics, with the few deliberate
  divergences recorded rather than discovered.
- The post-0.1.0 sub-projects S7 to S11 of the roadmap plan: multi-agent
  orchestration, durable runs with human-in-the-loop, tracing and evaluation,
  persistent sessions, and guardrails with structured output.

## Non-goals — out

- A finished visual design or a UI kit; L4 patterns and L5 styled components are
  later work.
- A general Python platform or notebook environment; `@smolagents-ts/exec-pyodide`
  is one optional `CodeExecutor` on WASM CPython, and the default stays QuickJS.
- A server framework, a deployment platform or a hosting product.
- A Hub client or a model-hosting service.
- An "improved" rewrite of upstream semantics. Where upstream is opinionated,
  the opinion is ported and documented.
- A dev UI or Studio, a streaming UI transport, voice, an agent-to-agent
  protocol, MCP server authoring, and a workspace sandbox — the platform gaps
  decision 0018 keeps out. Two are exceptions: decision 0034 schedules
  multimodal input, while output modalities stay out; and decisions 0026 and
  0038 bring retrieval in as the separate `@smolagents-ts/retrieval` package,
  while a hosted vector database stays a caller's `VectorStore`.

## Success criteria

Pre-registered on 2026-10-12 in the design record, before any of them was
measured.

| # | Criterion | How it is evaluated | Threshold | Status (2026-12-04) |
|---|---|---|---|
| G1 | one package installs and runs a CodeAgent in Node and in a browser | a twelve-line example, both targets | it runs in both, with no `node:` import inside the core | partly reached: the published install and the gate prove Node; the browser leg is compiled and jsdom-tested, with no browser runner yet (Q-04) |
| G2 | the action language is code, sandboxed by construction | a CodeAgent run whose generated JavaScript executes in QuickJS | the default executor is QuickJS, not `eval` | reached through the shipped defaults: the CLI and the examples use QuickJS; `CodeAgent` takes an injected executor (Q-12 erratum) |
| G3 | upstream vocabulary and prompt semantics survive the port | a name diff against upstream plus the prompt-fidelity checklist test | every ported name is present and the checklist test passes | reached: `packages/core/test/system-prompt.test.ts` carries the eleven rules and the parity suite replays the recorded corpus in the gate |
| G4 | the core is framework-agnostic and isomorphic | `pnpm depcruise` and `packages/core/test/architecture-guard.test.ts` | zero violations and no `node:` import under `packages/core/src` | reached: both are gate stages and green on the release tree |
| G5 | a run inspector and a chat surface are both buildable from shipped primitives | composing the L3 primitives in `packages/react`, then the L4 patterns and the L5 styled layer over them | both render from `AgentSession` alone | reached: the L3 primitives, L4 patterns and L5 styled layer ship in `@smolagents-ts/react` and `@smolagents-ts/react-ui` |
| G6 | behaviour is verifiable against upstream | ported suites plus golden transcripts driven by `MockModel` | the full gate is green at the revision under test | reached: the gate exited 0 on the release tree (1686 tests) and CI is green on `216cfd7` |
| G7 | the library extends without forking | middleware, component overrides, and the executor, model and tool seams | every seam has a documented extension point | reached: the model, executor, tool and run-store seams, middleware and the React override map are public exports; design section 9 lists the interfaces |

These are the goals of v1 as a whole. S1 reached G4 and G6 for the core runtime;
the status column records the 0.2.0 release state, and each cell names the
artifact that proves it.

## Constraints

- **Technical:** Node `>=22.12` (`engines`) and pnpm 12.3.4, which is the
  `packageManager` field and the single source of truth CI reads. TypeScript 6,
  ESM only. CI runs the gate on Node 22, 24 and 26, and a runtime smoke on Node,
  Bun and Deno.
- **Operational:** the whole gate runs offline. No credential is needed to
  build, test or pack this repository.
- **Legal or policy:** Apache-2.0, a derivative of upstream `smolagents`. The
  project keeps upstream's licence text verbatim, a `NOTICE` recording the
  derivation, a disclaimer on line one of `README.md`, and `docs/attribution.md`
  mapping modules to the upstream files they came from. The derivation reads
  upstream `main` at commit `96f33fa` (`v1.27.0.dev0`, 2026-10-06); the parity
  traces were observed on the `1.14.0` release. The two are separate
  comparisons -- the design says what was read, the recordings what was observed
  -- and no upstream API-compatibility range is claimed.
- **Time or budget:** none stated.

## Key components

| Package                         | What it owns                                                                                                                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `smolagents-ts`                 | the package a caller installs: five entries that re-export the core, the models, the tools, the QuickJS executor and the React layer, so one install carries the whole stack                                                   |
| `@smolagents-ts/core`           | the ReAct loop (`CodeAgent`, `ToolCallingAgent`), memory and steps, the event stream, typed errors, the prompt templates, the tool and executor interfaces, `AgentSession`, middleware, the `Monitor`, and the testing doubles |
| `@smolagents-ts/models`         | the `Model` seam and its provider adapters                                                                                                                                                                                     |
| `@smolagents-ts/models-gateway` | an OpenAI-compatible gateway adapter that reports the serving provider, the cache result and the routing metadata through `onResponse`, and lists the gateway's models                                                         |
| `@smolagents-ts/tools`          | the `tool()` ecosystem and default tools                                                                                                                                                                                       |
| `@smolagents-ts/exec-pyodide`   | a `CodeExecutor` implemented on WASM CPython (Pyodide), in-process on Node and in a page                                                                                                                                       |
| `@smolagents-ts/exec-quickjs`   | a `CodeExecutor` implemented on QuickJS-WASM                                                                                                                                                                                   |
| `@smolagents-ts/exec-remote`    | three Python executors behind one seam — a child process on this host, a Docker-hosted guest reached over one `docker exec` session and an E2B sandbox — each reached through its own subpath                                  |
| `@smolagents-ts/react`          | L2 hooks, L3 headless primitives over `AgentSession`, and the L4 patterns that compose them into a run inspector and a chat surface                                                                                            |
| `@smolagents-ts/react-ui`       | the L5 styled layer: four wrappers over the headless primitives and patterns, and a plain stylesheet a consumer copies and then owns                                                                                           |
| `@smolagents-ts/cli`            | the Node command line: upstream `cli.py`'s arguments and interactive questions, the model and tool factories over this port's adapters, and a renderer for the event stream                                                    |
| `@smolagents-ts/mcp`            | the MCP client: JSON-RPC 2.0 over a transport seam, Streamable HTTP and stdio transports, and an adapter that exposes a server's tools as this port's tools                                                                    |
| `@smolagents-ts/retrieval`      | retrieval as a wrapper around an unchanged agent: a retriever over a `VectorStore` seam, an in-memory store, a hashing embedder and an OpenAI-compatible embedder, offered as `augment` or as a tool                           |

Data moves one way through a run: the model returns text, the parser extracts a
code block, a `CodeExecutor` runs it against the tool registry, the observation
is folded into memory as a step, the loop repeats until the final answer, and
the `AgentEvent` stream reports each transition to whoever is watching.

## Milestones

Definitions from the design record's roadmap; status from the newest handoff
entry.

| #    | Milestone                          | Definition of reached                                                                                                              | Status |
| ---- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------ |
| S0   | Foundations                        | pnpm monorepo, TypeScript and Vitest configuration, changesets, publint/attw and pack-smoke CI, licence and notice, boundary rules | done   |
| S1   | Core runtime                       | loop, memory, steps, events, RunResult, errors, monitoring, prompts, AgentSession, middleware                                      | done   |
| S2   | Model layer                        | the `Model` interface plus OpenAI-compatible, Anthropic, Gemini and Hugging Face adapters                                          | done   |
| S3   | Tool system                        | the `tool()` ecosystem, `ToolCollection`, default tools                                                                            | done   |
| S4   | Code execution                     | `CodeExecutor` implementations, `exec-quickjs`, final-answer bridging, async tool-call bridging                                    | done   |
| S5   | React layer                        | L2 hooks, L3 headless primitives, examples                                                                                         | done   |
| S6   | Distribution                       | public publish, CLI, MCP, remote executors, `exec-pyodide`, docs site, L4/L5                                                       | done   |
| S1.5 | Parity harness                     | Python-to-TypeScript differential tests                                                                                            | done   |
| S7   | Multi-agent orchestration          | managed agents (agents as tools) and handoffs, so a supervisor delegates a subtask inside its own step budget                      | done   |
| S8   | Durable runs and human-in-the-loop | a run serializes its step state to a store seam and resumes, and an approval seam pauses a gated step                              | done   |
| S9   | Observability and evaluation       | a trace exporter over `AgentEvent` and an eval harness scoring a golden transcript                                                 | done   |
| S10  | Persistent sessions                | a session persists across runs behind the store seam                                                                               | done   |
| S11  | Guardrails and structured output   | a guardrail seam with tripwires and a schema-bound final answer                                                                    | done   |

S5's hooks and primitives are done, and the runnable example its definition also
names builds and runs in a browser tab at `examples/vite-app`. S6 is reached:
thirteen names are published across the core runtime, the model, tool, executor,
React and styled layers, the CLI, the MCP client, the three remote executors, the
Python executor and the two packages added in 0.2.0, retrieval and the gateway
model. The docs site publishes the documents with the example's build beside
them. 0.1.0 was cut on 2026-11-13; 0.2.0 was published on 2026-12-04 from release
commit f64cddc, with ten names at 0.2.0, `@smolagents-ts/cli` at 0.1.2, and
`@smolagents-ts/exec-remote` and `@smolagents-ts/mcp` at 0.1.1 (see
`docs/reports/2026-12-04-0.2.0-release-note.md`). L4 ships inside the react
package as the patterns that compose the primitives, and L5 as
`@smolagents-ts/react-ui`, the styled layer over both, so the run inspector and
the chat surface are shipped as components and as a stylesheet a consumer copies.

S1.5's harness is reached: a five-scenario corpus, a recorder for upstream 1.14.0
whose traces are committed, and a suite that replays them through our loop inside
the gate. The two divergences it measured are T-16 and T-18; the owner decided
both on 2026-10-25 — decision 0028 for the planning cadence and decision 0027 for
a budget-exhausted run's ending — and T-50 and T-49 implemented them.

S7 to S11 are the post-0.1.0 roadmap the owner adopted on 2026-10-16. Each
milestone is defined in
`docs/plans/2026-10-16-post-0.1.0-roadmap-plan.md`, and the line between what
they take and the platform gaps they leave out is decision 0018.

## Risks and mitigations

| Risk                                                     | Impact | Likelihood | Mitigation                                                                                                                                                                                                                                                                                                        |
| -------------------------------------------------------- | ------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| QuickJS async tool-call bridging is harder than expected | high   | medium     | spike before S4; the fallback ladder in the design record section 9.3; the executor seam keeps the choice reversible                                                                                                                                                                                              |
| Bundle size taken by Zod                                 | low    | medium     | target under 10 kB min+gzip excluding Zod — **erratum 2026-12-04:** never reached; the core entry measured ~59.6 KiB gzip unminified at 0.3.0 and is bounded by a ratchet (decision 0047), at 68 KiB since 0.4.0 raised it for the condensation policy (~65.0 KiB measured); Zod is a peer-installable dependency |
| upstream moves while the port is in flight               | medium | medium     | the port is pinned to one upstream commit, recorded in the design record                                                                                                                                                                                                                                          |

The full risk register, with owners, is the design record's section 15.

## Open questions — user-gated

- [x] Which sub-project follows S1: S2 (model layer) or S4 (code execution)?
      Answered by the owner on 2026-10-13: S2, on the completion report's
      argument that the ToolCallingAgent gaps make it the more useful next step.
- [x] Do the ToolCallingAgent gaps belong inside S2, or in a milestone of their
      own? Inside S2: a provider adapter is what makes those gaps observable
      against real traffic, so the milestone that adds the adapter is the
      milestone that closes them. Tracked as T-2 in `docs/04-tasks.md`.

## Revision log

Append-only. Newest last.

| Date       | Revision | Decision                                                                                                                                                                                                                                                                                                                                      | Authorized by                   |
| ---------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| 2026-10-12 | initial  | created from the pack template, transcribed from the v1 design record                                                                                                                                                                                                                                                                         | maintainer                      |
| 2026-10-13 | 2        | context pack adopted; spec transcribed without new scope                                                                                                                                                                                                                                                                                      | maintainer                      |
| 2026-10-13 | 3        | owner chose S2 after S1 and placed the ToolCallingAgent gaps inside it; both open questions above closed; no other scope change                                                                                                                                                                                                               | owner                           |
| 2026-10-13 | 4        | S2 split into S2a (model seam, OpenAI-compatible adapter, custom escape hatch) and S2b (the other three adapters); the S2a plan is written and no code has been executed from it                                                                                                                                                              | maintainer                      |
| 2026-10-14 | 5        | the first T-13 module lands: the key-components list gains `@smolagents-ts/cli` and the S6 note lists the modules that remain                                                                                                                                                                                                                 | owner (the T-13 sequence)       |
| 2026-10-14 | 6        | the second T-13 module lands: the S6 note records that the docs site publishes the documents and the example's build, and names the four modules that remain                                                                                                                                                                                  | owner (the T-13 sequence)       |
| 2026-10-14 | 7        | the third T-13 module lands: the key-components list gains `@smolagents-ts/mcp` and the S6 note names the three modules that remain                                                                                                                                                                                                           | owner (the T-13 sequence)       |
| 2026-10-14 | 8        | the fourth T-13 module lands: the key-components list gains `@smolagents-ts/react-ui` and the react row gains the L4 patterns, G5's evaluation names them, and the S6 note records that L4 and L5 shipped                                                                                                                                     | owner (the T-13 sequence)       |
| 2026-10-16 | 9        | the post-0.1.0 roadmap adopted: scope-in gains milestones S7 to S11, the platform gaps become named non-goals, and decision 0018 records the boundary                                                                                                                                                                                         | owner                           |
| 2026-11-09 | 10       | the retrieval exception lands: `@smolagents-ts/retrieval` joins the scope under decisions 0026 and 0038, and the non-goal list records the boundary the spec now describes                                                                                                                                                                    | owner (decisions 0026 and 0038) |
| 2026-12-04 | 11       | owner-authorized truth pass (review item D-02, approval O-07): S6 is done after the 0.2.0 publish, `exec-pyodide` moves from a non-goal to an optional executor, T-16 and T-18 record their 2026-10-25 decisions, the package table lists all thirteen published names, and the success criteria gain their release-time status with evidence | owner (O-07)                    |
