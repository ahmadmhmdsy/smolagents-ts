# DSH Step Zero — the bridge runs a CodeAgent inside a headless harness turn

**Contract**

- **Role:** record — the raw evidence and its reading for the Step Zero spike that gated the DSH integration (T-88, plan phase 1).
- **Mutability:** history — a dated record. Correct it by appending a new report, never by rewriting what the probes printed.
- **Read when:** T-89 is built, a probe result is doubted, or the harness seam is asked about again.
- **Update when:** never after the commit that records it; a later probe belongs to the bundle report.

**Date:** 2026-12-05. **Task:** T-88. **Plan:** `docs/plans/2026-12-05-dsh-smolagents-integration-plan.md`,
phase 1. **Decision:** `docs/09-decisions/0048-the-harness-integration-is-a-delegation-backend-and-a-preset.md`.

**Question asked:** before writing the bundle, prove on a throwaway spike that a Cordis plugin
loaded into a headless harness turn can (a) stream through the harness model route, (b) execute
real standard tools through `ctx.tools.execute`, (c) run a real `smolagents-ts` `CodeAgent` against
that model, and (d) survive or refuse what must be survived or refused — with raw outputs, not
prose.

**Verdict: pass.** Every probe item has raw JSON evidence; the one item that could not be tested
interactively (an actual user approval prompt, no answerer exists in headless) was tested in its
fail-closed form and is recorded as a limitation for phase 2, not a failure. Nothing in the spike
says "stop the integration".

## Environment and method

- Node `v24.18.0`; harness `E:/deepseek-harness`; `@deepseek-ai/dsh` `0.2.1-rc.2`; profile
  `headless` plus a `--patch` overlay.
- Model route `opencode-go` / `deepseek-v4.1-flash`, harness reasoning effort `max` (the owner's
  live `web` route, copied into the overlay; the headless bundle disables the managed credential
  store, so the overlay restores `credentials`, `authorization` and `deepseek-account`).
- Spike plugin at `.dsh/spike/2026-12-05-dsh-bridge/probe/` — a Cordis plugin
  (`inject: llm, tools, agents, approval`) that registers one model-visible tool, `spike_probe`,
  and does the probing inside that tool's body, i.e. inside a real harness turn with a real
  `ToolRunContext`. Its dependencies are the published `@smolagents-ts/core@0.2.0` and
  `@smolagents-ts/exec-quickjs@0.2.0` plus `zod@4`, installed beside the plugin — the same shape
  the installed bundle will have.
- Command (from `E:/deepseek-harness`), once per probe run:

  ```text
  node --import tsx/esm apps/cli/src/bin.ts --profile headless --patch <overlay.yml> --json "<task>"
  ```

- Raw evidence is under `.dsh/spike/2026-12-05-dsh-bridge/evidence/` (untracked, ignored):
  `probe-all-*.json`, `probe-codeagent-*.json`, `probe-approval-*.json`, and the parent
  `headless-run*.jsonl` / `.stderr.txt` for each run.

## Probe results

### 1. The model route answers through `ctx.llm.stream` — pass

Plugin called `ctx.llm.stream` with the configured route and `sessionId: agent.id`; the raw
evidence records: exact text `PROBE-OK`, finish `stop`, usage `52` in / `19` out, four reasoning
deltas, `replayStateKeys: ["response", "blocks"]`, 1387 ms. A second call requested a tool; the
stream produced one `tool-call-delta` group named `probe_ping` with `{"value":7}` and finish
`tool-calls`, 2002 ms.

Two facts the bundle must carry, both learned the hard way in the spike:

- **The route needs a session id.** The first call returned
  `400 {"type":"MissingSessionID", ... Request is missing x-opencode-session}` because the adapter
  maps `GenerateOptions.sessionId` to that header. The bridge model must always stamp a non-empty
  `sessionId` (the child agent's own id is the natural value); a missing one is a hard 400, not a
  warning.
- **Finish shape.** Chunks arrive as `{type: "finish", reason: {kind: "stop" | "tool-calls" |
  "max-tokens" | "aborted" | "error"}}`; the first spike read `finish.kind` and silently reported
  `other` for everything. Map `finish.reason.kind`, and map `max-tokens` to the package's
  `length`.

### 2. Real standard tools execute through `ctx.tools.execute` — pass

- `ctx.tools.schemas(agent)` returned **27** host-plane schemas. A minimal JSON-Schema→zod
  converter in the probe converted **27/27**, zero failures — the bridge does not need a
  general-purpose schema compiler for the standard preset, but it must still sanitize names and
  reject unsupported keywords rather than guess.
- `read` executed with `isError: false`, 56 ms; the result's keys are
  `[isError, content, meta, value]`, and `content` is harness blocks — not a package
  `ToolCallResponse`. The bridge must convert blocks to the package's text/error shape.
- An unknown tool name resolved to `{isError: true, error, content}` whose text is
  `Error: unknown tool "spike_tool_that_does_not_exist"`; it does **not** throw. A guest's
  hallucinated tool must become a package tool error, not a crashed bridge.
- Initiator inheritance was checked inside and outside `ctx.agents.withInitiator`; both report the
  parent session id, because a tool body already runs inside the initiating scope. So the bridge
  does not need `withInitiator` for tools it executes from within `smolagents_run`; it will need it
  if it ever executes outside a turn (it will not, in v1).

### 3. A real `CodeAgent` runs over the harness model — pass

`HarnessModel` implemented the package's `Model` seam over `ctx.llm.stream`:

- `ChatMessage[]` → harness `RequestMessage[]` (identity-free user text, fabricated assistant and
  tool messages with ids and `source` records; `systemPrompt` → `GenerateOptions.system`);
- package tools → harness `ToolSchema` with `parameters` from the zod-derived JSON Schema;
- streamed text/tool-call deltas → `ChatCompletionChunk`; usage → package `TokenUsage`;
  finish mapping as above.

The probe's `CodeAgent` (one `echo` tool, QuickJS executor, `maxSteps: 4`) returned output
`"bridge-ok"`, state `success`, **one** model call through `ctx.llm.stream`, raw finish `stop`,
token usage `62` in / `187` out, 2647 ms. Raw file:
`probe-codeagent-1796492533281.json`. That is the whole integration in one sentence: a package
`CodeAgent` ran its code-as-action loop against the harness model and returned the answer.

Note for the bundle: the package's QuickJS executor prints its own console logger lines
("Running code in QuickJS ...") to stdout, which pollutes a `--json` parent run; the bridge must
pass a no-op or routed logger.

### 4. Cancellation, timeout and disposal behave — pass

- Infinite guest loop with `executionTimeoutMs`: rejected `AgentTimeoutError` after 503 ms; the
  run produced evidence instead of hanging the turn.
- Guest parked on a host promise, then turn abort: rejected `AgentCancelledError` after 323 ms
  (`signal` propagated into the executor; the first attempt failed only because the guest called a
  no-argument tool as `never_resolves()`, which the package rejects before parking).
- `executor.dispose()` settles in 2–4 ms and a later `execute` rejects `AgentExecutionError`.
  The bridge must dispose the executor it creates in a `finally`, or a long-lived host leaks
  QuickJS state across runs.

### 5. Approval and sandbox: fail-closed for a guest, with one honest caveat — pass with a caveat

Run under an overlay whose permission preset is `workspace-write` + `approval: ask`, i.e. the
strictest composed policy the harness offers, with no answerer in headless:

- A direct `ctx.approval.request(...)` from inside the turn returned `unavailable` (first attempt
  reported `cannot get property "approval" without inject` — the probe's `inject` list had to name
  `approval`; a plugin that skips it cannot even reach the service).
- A nested `write` to a path outside the workspace, executed through `ctx.tools.execute`, was
  denied: `isError: true`, content
  `Error: [sandbox: file access denied under workspace-write mode]` plus the escalation advisory;
  **the file was not created**.
- The escalation advisory invites a retry with `sandbox_permissions` + `justification`; that retry
  was made and also denied: `Error: sandbox escalation to "danger-full-access" requires approval,
  but no approval channel is available`; **still no file**. A guest cannot talk its way out.
- A nested `write` **inside** the workspace succeeded and created its file (the probe removed it),
  so the denial is the policy, not a broken tool.

Caveat to carry into the bundle (not a Step Zero failure): these denials are the **tools runtime
and sandbox** enforcing policy inside a nested call. The harness agent loop's own interactive
approval gate is not in that path — a nested call from the child does not pass through the parent's
step-level approval check. The owner's live profile is `danger-full-access` + `never`, so v1 does
not regress it; the bundle must state this limit and should refuse or warn when the composed policy
is an interactive `ask` it cannot service, rather than silently bypassing it.

### 6. Parent log shape — pass for the spike

Each headless parent run logged exactly **one** `tool_call` / `tool_result` pair for `spike_probe`,
including the run that installed nothing and the runs that failed to boot. The bundle's
`smolagents_run` call will follow the same pattern; phase 2 asserts it for the real tool and adds
the delegation fields.

## What the bundle (T-89) must implement, from this evidence

1. **Model bridge:** `ctx.llm.stream` per call, `sessionId` written into every `GenerateOptions`,
   system prompt via `options.system`, tool schemas from the harness registry, finish mapping
   `finish.reason.kind`, usage mapping with cache fields left absent, and no fabricated reasoning,
   image or file blocks the harness cannot represent.
2. **Tool bridge:** harness `ToolDefinition` → package `Tool` with JSON-Schema→zod conversion over
   the standard-preset schemas (27/27 here), name sanitizing, isError/unknown-tool/block→text
   handling, and no exceptions escaping a guest call.
3. **Executor:** QuickJS per run with a routed (silent) logger, `finally` disposal, and the guest's
   `executionTimeoutMs`/abort passed through.
4. **Tool surface:** `smolagents_run` as a normal `ToolDefinition` (visible, auditable, one
   tool_call/result pair per delegation), plus the `SubagentProvider` registration; the preset row
   only adds the provider and the tool, not a new agent loop.
5. **Approval:** document that delegated native calls are mediated by the tools runtime and sandbox,
   not by the parent's interactive gate; v1 refuses to claim otherwise, and the owner profile
   stays `never`.
6. **Headless install:** the smolbench profile must restore the credential rows the headless bundle
   disables (or set the provider key by env), as the spike's overlay did; the bundle's README states
   it.

## What this spike did not test (phase 2 and the bench own them)

- The installed-plugin layout with a real `cordis.patch.yml` row and restarted host (spike used
  `--patch` + `tsx`); T-89 proves it.
- Interactive approval answered by a human (no answerer in headless); T-89 proves the live `web`
  behaviour or documents the refusal.
- Token accounting of the child in the parent's ledger, streaming/step cards for the child, and
  resume — design limits, stated in decision 0048, not promised by v1.
- Image/reasoning content transfer through the model bridge (spike used text only); the model
  bridge's lossy mapping is documented as a limit.
- PTC / hosted tools, cost caps with a `priceTable`, and the `smolagents-ts` benchmark arms; T-90
  owns those, with a committed pre-registration before the first scored run.

## Appendix — import probe of the plugin path

Run from the harness checkout (where `tsx` resolves), against the spike directory:

```text
node --import tsx/esm -e "const m = await import('file:///E:/python_projects/smolagents_ts/.dsh/spike/2026-12-05-dsh-bridge/probe/src/index.ts'); console.log('IMPORT_OK', Object.keys(m).sort().join(',')); const q = await import('file:///E:/python_projects/smolagents_ts/.dsh/spike/2026-12-05-dsh-bridge/probe/node_modules/@smolagents-ts/exec-quickjs/dist/index.js'); console.log('QUICKJS_OK', typeof q.QuickJSExecutor);"
```

```text
IMPORT_OK apply,inject,name
QUICKJS_OK function
```

Exit 0: the plugin module loads from a file URL beside its own `node_modules`, which is the
resolution shape the installed bundle row will use (`file://` URL anchored beside the patch), and
the QuickJS package resolves and exports its executor from that same layout. The headless run
already proved the WASM actually instantiates (the CodeAgent probe executed code); this probe only
pins the import path.

## Evidence index

| item | raw file(s) | result |
|---|---|---|
| model route text + tool call, sessionId requirement | `evidence/probe-all-1796492210963.json` | exact `PROBE-OK`; tool call `{"value":7}`; usage/stop recorded |
| 27 schemas, read, unknown tool, initiator, abort/dispose | `evidence/probe-all-1796492210963.json` | 27/27 converted; read ok; unknown tool is a tool error; timeout 503 ms; dispose 4 ms |
| CodeAgent over the harness model | `evidence/probe-codeagent-1796492533281.json` | output `bridge-ok`; one `ctx.llm.stream` call; 62/187 tokens; 2647 ms |
| approval fail-closed under `workspace-write` + `ask` | `evidence/probe-approval-1796492742072.json` | `unavailable`; deny without and with escalation; no file created; in-workspace write ok |
| parent log one call/result pair | `evidence/headless-run*.jsonl` | exactly one pair per run |
| plugin path import + QuickJS package load | command in the appendix | `IMPORT_OK apply,inject,name`; `QUICKJS_OK function`; exit 0 |

Exit criterion of plan phase 1 ("every probe has raw evidence or a documented kill") is met;
this report is the evidence record. Phase 2 starts at T-89.
