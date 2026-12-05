# DSH bundle v1 — a real CodeAgent runs inside an installed harness profile

**Contract**

- **Role:** record — what the smolagents delegation bundle is, what was built, and what the installed-profile run proved (T-89 progress).
- **Mutability:** history — a dated record; a later run appends a new report, it does not rewrite this one.
- **Read when:** continuing T-89/T-90, or asking what the bundle does and what it does not.
- **Update when:** never after the commit that records it; the close-out report for T-89 is a new file.

**Date:** 2026-12-05. **Task:** T-89. **Plan:** `docs/plans/2026-12-05-dsh-smolagents-integration-plan.md`,
phase 2. **Decision:** 0048. **Status:** v1 built, unit-tested and proven in an installed headless
profile; the preset roster, the live `web` install and the owner's real task remain.

## What was built

`E:\dsh-plugins\dsh-smolagents` — the private bundle (TypeScript source, `tsc` to `dist/`):

| file | role |
|---|---|
| `src/bridge/model.ts` | the package `Model` over `ctx.llm.stream`: ChatMessage -> harness messages, tool schemas, text/tool-call deltas, usage, `finish.reason.kind` mapping |
| `src/bridge/schema.ts` | JSON Schema -> zod and guest-name sanitizing |
| `src/bridge/tools.ts` | harness `ctx.tools.schemas(agent)` -> package tools; each guest call runs the real host tool through `ctx.tools.execute`; a host error becomes a tool error; `smolagents_run` is always hidden from the child |
| `src/bridge/runner.ts` | builds the `CodeAgent` over a per-run QuickJS executor, runs it, disposes in `finally`, writes `run.json`, `trace.json`, `transcript.md` |
| `src/tool.ts`, `src/index.ts` | the visible `smolagents_run` tool (preset-scoped plugin) |
| `src/host.ts` | the same tool at host plane, shipped `disabled` for headless profiles |
| `src/provider.ts` | the `SubagentProvider` named `smolagents` (start, result mapping, dispose) |
| `cordis.patch.yml` | provider row (enabled), host tool row (disabled), and the `Smolagents CodeAgent` preset row |

The preset is the standard toolset plus `smolagents_run` and `smolagents_delegate` (a
`tool-subagent` row whose `provider` is the new one); the session loop stays the harness loop.

## Verified

**Unit tests: 7/7 pass, offline, no network.** `cd E:\dsh-plugins\dsh-smolagents; npm test`
(exit 0, 541 ms): schema conversion (required/optional, rejection of a wrong type), name
sanitizing, one full model turn in both directions (harness message ids/source, system field,
tool schemas, sessionId, text/tool-call/usage/finish), `tool-calls` finish mapping, a bridged tool
call plus the host-error path, a real `CodeAgent` run end to end against a scripted model
(output `echo:bridge-ok`, one child tool call, three artifact files, `run.json` round-tripped), and
the provider mapping a run to a `SubagentResult` (`stopReason completed`, text output).

**Installed-profile headless run: pass.** A fresh `smolbench` profile was created from the
`headless` template, the bundle added as a `file:` dependency and to `dsh.profile.bundles`,
`pnpm install` exit 0. Run:

```text
node --import tsx/esm apps/cli/src/bin.ts --profile smolbench --patch <overlay> --json "<task>"
```

Raw parent transcript (`headless-bundle-2.jsonl`): exactly one `tool_call` / `tool_result` pair
for `smolagents_run`; the tool result text is `BRIDGE-INSTALLED-OK` plus the metrics line
`success · 5 steps · 0 child tool calls · tokens 144 in / 325 out · route
opencode-go/deepseek-v4.1-flash` and the artifact path; the parent then answered
`BRIDGE-PARENT-DONE`, turn end `completed`. The run's own artifact
(`bundle-run.json`): state `success`, 6605 ms, 144/325 tokens, 5 steps, 0 child tool calls,
empty diagnostics; `bundle-transcript.md` shows the first prose turn was repaired by the package
(`No action found...`), then `answer = "BRIDGE-INSTALLED-OK"; final_answer(answer)`.

Two install defects were found and fixed by the run, both worth knowing:

- The harness rejects `timeoutMs: 0` on a tool (`timeoutMs must be a positive finite number`);
  the bundle now uses a one-hour guardrail.
- A `file:` bundle copied into a profile `node_modules` does not refresh on
  `pnpm install --force`; the installed copy must be removed (or version-bumped) to pick up a
  rebuild.

**Not verified, and why:**

- **The preset roster.** In `headless` the `smolagents-preset` row reports
  `pending (waiting for service: agentPresets)` — headless composes no preset registry, so this is
  expected, not a bundle defect; the preset was not exercised. Selecting it needs the `web`
  profile (or any composition that mounts `agentPresets`), which is the next step.
- **The live `web` install and the owner's real task.** Not touched; the plan installs into
  `web` only after this headless proof, with a profile backup and a one-row rollback.
- **The provider over a real route.** The provider mapping is unit-tested offline; the headless
  run exercised the tool path, not `smolagents_delegate`.
- **Approval semantics.** Delegated native calls run the tools runtime and sandbox, not the
  parent loop's interactive approval gate (Step Zero finding). v1 documents it and the owner
  profile is `danger-full-access` + `never`.
- **Child tokens in the parent ledger, step cards, live transcripts, resume, media/reasoning.**
  Design limits of the external provider seam, stated in the README and decision 0048.

## Next

1. Install the bundle into the live `web` profile (backup, one row edit, restart), confirm
   **Smolagents CodeAgent** is selectable, select it, and run one real task in this GUI; record the
   session id, the card, the answer and the artifact path (phase 3).
2. Only then T-90: commit the benchmark pre-registration and start the 18-run bench.

**Evidence (untracked, under `.dsh/spike/2026-12-05-dsh-bridge/evidence/`):**
`headless-bundle-2.jsonl`, `headless-bundle-2.stderr.txt`, `bundle-tests.txt`, `bundle-run.json`,
`bundle-trace.json`, `bundle-transcript.md`, `smolbench-package.json`.
