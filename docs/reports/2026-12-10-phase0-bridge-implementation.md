# 2026-12-10 — Phase 0 bridge implementation: truthful ledger, bounded child, six-tool plane

**Contract**

- **Role:** the implementation record for Phase 0 of
  `docs/plans/2026-12-10-bridge-package-v1-1-plan.md`: what changed in
  `E:/dsh-plugins/dsh-smolagents`, what the offline tests prove, what was installed, and what
  still needs the owner's restart and smoke.
- **Mutability:** pinned to the revision it was written at. A later correction is a new dated entry
  or report, never a rewrite of this one.
- **Read when:** reviewing the Phase 0 diff, judging whether the bridge ledger is trustworthy, or
  preparing the Phase 1 probe.
- **Update when:** the owner restarts and the manual smoke lands; record that as a new handoff
  entry, not by editing this record.

- **Status:** implementation done 2026-12-10T13:30+03:00; installed copy refreshed; **GUI restart
  pending**, so the running session still uses the old plugin build.
- **Owner:** lead.
- **Deliverable:** `dsh-smolagents` 1.0.1 in `E:/dsh-plugins/dsh-smolagents`, no
  `@smolagents-ts` release.
- **Inputs pinned:** the plan above; council record
  `docs/reports/2026-12-10-bridge-package-council.md`; installed profile
  `C:/Users/AhmadMhmoud/.dsh/profiles/web`.
- **No model calls and no benchmark runs were made.** The test harness scripts the model stream
  and the host tools service; `npm test` makes no network call.

## What changed

### The run result (T-98)

- `src/bridge/runner.ts`: a child failure **returns** a result instead of throwing a string. It
  carries `state: 'error'`, `output: null`, the summed `tokenUsage` of the steps the child
  actually ran, the measured `timing` and `wallMs`, `steps` (action only) vs `memorySteps`,
  `childToolCalls`, `artifactsDir`, `diagnostics`, `limits`, `instructions`, `capabilities`,
  `childPlane`, `agentKind` and `error`. The failed run still writes `run.json`, `trace.json`
  and `transcript.md`.
- `stepSummary` keeps the raw `modelOutput` (first 4000 chars); `trace.json` writes
  `modelOutputs[]` so a parse-error reply is evidence even when the loop recovered, and even on a
  failed run.
- `src/tool.ts`: `smolagents_run` returns that object instead of throwing after a child failure;
  the output schema gains `error`, `wallMs`, `memorySteps`, `tokens.cachedInput`,
  `tokens.cacheWriteInput` and `limits`; `steps` is now the action-step count. The renderer shows
  wall, effective limits, the clamped note and the error. Only a refusal to start (no route, nested
  delegation) still throws.
- Wall default raised `600000 → 900000` ms; still an override.

### The child ceiling and safety (T-102)

- `runner.ts`: effective limits are computed with `RUN_LIMITS_CEILING` imported from
  `@smolagents-ts/core` (never copied) and echoed as `{requested, effective, clamped}`; the
  result and `run.json` both carry them. A request above the package ceiling is visible, not
  silent. Phase 2 will make the ceiling a deployment seam; Phase 0 only tells the truth about it.
- `src/bridge/model.ts`: `reasoningEffort` is forwarded on the harness request when configured;
  capabilities come from the child kind (`toolCalls: false` for a CodeAgent).
- `src/bridge/tools.ts`: a hard deny list independent of config — `smolagents_run`,
  `smolagents_delegate`, `subagent`, `subagent_fork`, `spawn_teammate`, `workflow`, `ralph`,
  `team_task_*` — plus a row-level `childTools` allow list (six tools in the bundle patch) with a
  diagnostic for a requested name the plane does not register. Calls still go through
  `ctx.tools.execute` under the parent agent.
- `runner.ts`: a module-scoped `AsyncLocalStorage` depth counter; `maxChildDepth = 1`; a nested
  `runBridge` is refused before the child is constructed. The offline test proves the context
  survives the QuickJS host-call await (the plan had a fallback in case it did not; it was not
  needed).
- `src/bridge/instructions.ts` (new): collects `user/message` events whose
  `source.kind === 'agent-instructions'` from `agent.session.surface.nodes` via `eventAt(seq)`,
  joins them, caps at 65536 UTF-8 bytes and records `{text, sources, capped, bytes, sha256}`.
  A read failure returns an empty pack plus a diagnostic and never fails the run. The runner
  composes `DEFAULT_INSTRUCTIONS` first, then `customInstructions` if any, then the pack, and
  records `{defaultChars, packChars, packBytes, sha256, capped, sources}` in `run.json` and
  `trace.json`.
- `src/provider.ts`: collects the same pack from `request.parent`, maps a failed child to
  `stopReason: 'error'` with a trimmed diagnostic naming the error and the evidence directory,
  and invents no usage. The row stays mounted with no tool pointing at it (reserved for T-99).
- Bundle and docs: `cordis.patch.yml` host row adds `maxWallMs: 900000` and the six-tool
  `childTools` plane; the preset loses the `tool-smolagents-delegate` row, gains the two
  `tool-plugin-manager`/`tool-plugin-market` rows the standard copy has (disabled, as there),
  and its persona now says `smolagents_run` is opt-in and narrow. The provider row is commented as
  reserved. `README.md` is rewritten for the real rows, the six-tool plane, the instruction pack,
  the approval seam, the limits echo and the artifact fields; the false "no approval gate" claim
  and the "row disabled" line are gone.

## Evidence

- `cd E:/dsh-plugins/dsh-smolagents && npm test` → **19 pass, 0 fail** (build then
  `node --test test/*.test.mjs`). The ten Phase 0 acceptance tests map as:

  | test | proves |
  |---|---|
  | A1 | a failed child reports summed tokens (equals the trace sum), measured wall and evidence |
  | A2 | delegation doors never bridged; the six-tool allow list; nested `runBridge` refused at depth 1 with zero nested model calls |
  | A3 | `reasoningEffort` reaches `ctx.llm.stream`; absent when unset |
  | A4 | CodeAgent capabilities `toolCalls: false`; a ToolCallingAgent bag reports true |
  | A5 | format line first, once; pack follows; 70 KB cap with `capped: true`; provenance; a session read failure is a diagnostic, not a failed run |
  | A6 | requested 3M total tokens echo as effective 1M, `clamped: true`, in result and `run.json` |
  | A7 | parse-error replies and failed-run replies survive in `trace.modelOutputs` |
  | A8 | `steps` is the action count; `memorySteps` is larger; both in `run.json` |
  | A9 | a host policy rejection reaches the child as an error observation; the rejected effect never runs; the bridge calls `ctx.tools.execute` once |
  | A10 | the preset id set equals the standard preset's, with no unexplained drift |
  | A11 | the registered tool returns a failed child as a result (tokens, wall, error, render) |

- Installed copy refreshed with `pnpm remove dsh-smolagents && pnpm add
  dsh-smolagents@file:E:/dsh-plugins/dsh-smolagents` in the profile (plain `pnpm install`
  treats a `file:` snapshot as unchanged): installed version **1.0.1**, patch carries
  `maxWallMs: 900000` and `childTools`. Every installed `dist/*.js` hash equals the source
  build (9/9, no diff).
- Backup before install: `C:/Users/AhmadMhmoud/.dsh/profiles/web/.dsh-smolagents-backup-20261210-133009`
  (previous `dist`, bundle `cordis.patch.yml`, installed and profile `package.json`, profile
  `cordis.patch.yml`, previous `pnpm-lock.yaml`).

## Deviations from the plan, recorded

- A10 parity required adding the two disabled `tool-plugin-manager`/`tool-plugin-market` rows the
  preset had lost; without them the drift test fails on an unexplained missing row. That is a
  preset-copy repair, not a new row of our own.
- `customInstructions`, when set, is now appended between the format line and the pack instead of
  replacing the format line; the plan's instruction rule ("default first") and the preset's use
  (no custom instructions) both hold.
- The approval test (A9) proves the bridge's contract with the host tools service — the rejection
  is returned by the service and arrives as an observation; it does not spin the real
  `ToolsService`. The README states that seam, not a stronger claim.

## What remains before Phase 0 is closed

1. **Owner restart of the GUI** (required: plugin modules loaded at boot; the running session still
   has 0.1.0 in memory).
2. One manual smoke through the UI: one small `smolagents_run` returns nonzero tokens, a measured
   wall, the six-tool plane and an artifact directory; if a call fails, the result shows the failure
   ledger rather than a thrown error.
3. Then Phase 1 (T-101 probe, T-103 wiring smoke) may start, under its own owner gate.

## Rollback

Restore the backup directory's `dist`, `bundle-cordis.patch.yml`, `installed-package.json`,
`profile-package.json`, `profile-cordis.patch.yml` and `pnpm-lock.yaml` to their slots, run
`pnpm install` in the profile, and restart. The source tree itself is not under git in
`E:/dsh-plugins/dsh-smolagents`; the backup is the rollback artifact.
