# 03 — Handoff (state)

**Contract**

- **Role:** narrative state — where we are.
- **Mutability:** **append-only, newest first.** Never edit or delete a past
  entry. Correct a past entry by writing a new entry that supersedes it.
- **Read when:** session start, before anything else.
- **Update when:** any milestone, incident, decision, or resume point.

**Why append-only:** the value of this file is that it records what was
believed at the time. Editing history destroys exactly that.

---

## Entry format

Copy _templates/handoff-entry.md. Every entry answers:

- **State** — where the project is right now.
- **Did** — what this session actually changed.
- **Verified** — what was checked, with the command and the result.
- **Unverified / open** — what was not checked and what remains.
- **Next** — the single next step.
- **Blockers** — anything gated, and on what.
- **Artifacts** — paths worth opening, as path:line where possible.

## Rotation

The newest entries stay inline, newest first. Older entries move verbatim to
`docs/handoff/archive-2026.md`; rotation never deletes and never rewrites. A new
entry is prepended inside the markers below.

---

<!-- rotate:begin -->

## 2026-12-10T16:35:00+03:00 — 0.3.0 is published and the profile copy is reinstalled; the restart and live echo remain

**State.** `smolagents-ts@0.3.0` and its twelve scoped packages are on npm: the six fixed-group names at 0.3.0, `exec-pyodide`/`models-gateway`/`react-ui`/`retrieval` at 0.2.1, the CLI at 0.1.3, and `mcp`/`exec-remote` at 0.1.2. The release commit is `7b980de`, its tags are pushed, and CI on it was green. The plugin is 1.1.0 on `@smolagents-ts/core@0.3.0`; the web profile's installed copy carries the 4M/150/120 row and the new runner. The running GUI still holds 1.0.1 until the owner restarts.

**Did.** Ran the full gate (green after moving two local scratch scripts out of lint scope), bumped and published 0.3.0, pushed tags, verified the registry from a clean consumer (facade VERSION 0.3.0, 147 exports; core VERSION 0.3.0 with `resolveLimitsCeiling`), reinstalled the plugin and the profile copy, and recorded the evidence.

**Verified.** `pnpm gate` exit 0; `git push --follow-tags` pushed the release tags; `npm view` answered every expected version; plugin `npm test` 23/23 against the published 0.3.0; profile `dsh-smolagents` 1.1.0 with `core@0.3.0` and the ceiling row.

**Unverified / open.** The live child run: it needs the owner's GUI restart, then one `smolagents_run` must echo effective 4M/150/120 without a `limitTotalTokens` stop. The `opencode-go` route stays unpriced (`costPricing: unknown`), so `maxCostUsd` is advisory until T-105.

**Next.** Owner restarts the GUI; run the live acceptance and record the installed core version and SHA. Then Phase 3's pre-registration.

**Blockers.** Owner restart; nothing else.

**Artifacts.** `docs/reports/2026-12-10-0.3.0-release-note.md`, `docs/reports/2026-12-10-phase2-ceiling-council.md`, tag `smolagents-ts@0.3.0`, profile `C:/Users/AhmadMhmoud/.dsh/profiles/web`.

## 2026-12-10T16:10:00+03:00 — Phase 2 is implemented and green; the release, reinstall and restart remain

**State.** The deployment-ceiling seam is in the package and the plugin: `resolveLimitsCeiling` plus the third ceiling argument, `AgentOptions.limitsCeiling`, a run-local handle view, the plugin echo (`limitsCeiling`, `costPricing`), and a 4M/150/120 row with `maxSteps: 120`. Core typecheck, build and 72 files / 839 tests pass; the plugin compiles and its 23 offline tests pass. Nothing is published or installed yet.

**Did.** Implemented the seam and its tests (A13-A15), bumped the plugin to 1.1.0 and its ranges to `^0.3.0`, wrote the 0.3.0 changeset, and recorded the Phase 2 outcome and a native-condensation Phase 5 in the plan.

**Verified.** `pnpm --filter @smolagents-ts/core typecheck` and `build` exit 0; `pnpm vitest run --project core` 72/839 green; `npm test` in the plugin 23/23; `npm whoami` answers `ahmadmhmdsy` from the gitignored `.env` token, so the release can run.

**Unverified / open.** The 0.3.0 release gate and publish; the reinstall and restart; the live 4M echo. The `opencode-go` route stays unpriced, so `maxCostUsd` is advisory until T-105 forwards a price table. Condensation is a plan, not code (T-106/T-107).

**Next.** Run the release gate, publish 0.3.0, bump/install the plugin, restart, then the live acceptance.

**Blockers.** None technical; the release is irreversible and the GUI restart is the owner's.

**Artifacts.** `docs/plans/2026-12-10-bridge-package-v1-1-plan.md` (Phase 2 outcome), `docs/reports/2026-12-10-phase2-ceiling-council.md`, `.changeset/phase2-run-limits-ceiling.md`, `E:/dsh-plugins/dsh-smolagents`.

## 2026-12-10T15:06:00+03:00 — G1 passed: the nested-dispatch fix is live and the Z rerun passes

**State.** After the 15:00 restart the installed build with the `parent` token fix is live. The Z task was rerun unchanged on the same dirty worktree: `state: success`, 10 action / 13 memory steps, 8 child tool calls (6 pwsh, 1 read, 1 edit), **0 collapse errors**, 94,043 ms wall, 15,166 billed input + 2,201 output = 17,367, 130,391 processed, limit 1M not hit. The child repaired line 372 and reported 20 files / 157 tests green; independently verified: worktree clean at `bd26cb4`, suite exits 0 in 15.3 s. **G1 passes**, so Phase 2 is allowed. Three `AGENT_PARSING` repair steps remained under the 30 KB pack.

**Did.** Reran Z on the restarted build; verified the worktree, the suite and the artifact ledger; appended the pass to the wiring report; marked T-103/T-104 done and left T-97's gate as the owner release yes.

**Verified.** Result `2823b360-14d0-4d53-91c6-65958697cd8e`; trace has 8 calls and 0 `only run_code is callable directly` observations; `run.json` and the tool result agree; worktree `git status` empty.

**Unverified / open.** n=1 Z; Standard arm not staged; the DSML repair cost is unquantified beyond 3 steps in this run.

**Next.** Phase 2: decision record, `resolveBudget` ceiling seam, 0.3.0 publish, plugin dep bump, 3M row, restart. Owner yes needed for the release steps; local code can start now.

**Blockers.** Owner release yes for T-97 (publish/restart). Nothing else.

**Artifacts.** `docs/reports/2026-12-10-phase1-wiring-smoke.md` (addendum), `.dsh/prodbench/2026-12-10/phase1/z/bridge-run-live-1.json`, run dir above.

## 2026-12-10T14:50:00+03:00 — Phase 1 Z smoke rejected the child tool plane; nested-dispatch fix built, restart pending

**State.** The format probe closed (48/48 fenced, 0/48 native markup, 125,558 processed, echo 200 both ways). The Z wiring smoke then rejected the Phase 0 build: in a clean `bd26cb4` worktree with one injected `include_usage` defect, the child made 69 tool calls and **all 69 failed** with "unknown tool `pwsh`: only `run_code` is callable directly", so 54 memory steps / 780,200 processed / 599 s ended cancelled and the defect stayed unfixed. Root cause: the bridge executed parent tools through `ctx.tools.execute` without the PTC nested-dispatch `parent` token. Fix built: forward `exec.token` through `runBridge` and `bridgeTools`; A12 models the collapse; `npm test` 20/20; installed dist refreshed. Not live until a restart.

**Did.** Ran probe and Z; diagnosed with the DSH source (`core/tools/src/index.ts:1359,1416`; `ptc.ts:547`); changed `src/bridge/tools.ts`, `src/bridge/runner.ts`, `src/tool.ts`; added A12; wrote the wiring report; refreshed the 9 installed dist files.

**Verified.** Probe numbers above; Z evidence: run `c215cd7d` (54 steps, 69/69 collapse errors) and `7c915210`; worktree still holds `include_usage: false`; installed hashes match; 20/20 tests.

**Unverified / open.** Fix not live; Z rerun not done; Standard arm absent (the headless profile has no provider adapter); the first child reply was DSML under a 25.5 KB pack — repeat the pack probe in Phase 4.

**Next.** Owner restarts the GUI; rerun the Z task unchanged; only a pass moves G1 and unblocks Phase 2.

**Blockers.** GUI restart (owner). Phase 2 and T-97 stay blocked on G1.

**Artifacts.** `docs/reports/2026-12-10-phase1-wiring-smoke.md`, `.dsh/prodbench/2026-12-10/phase1/z/`, the run dirs above, A12 in `test/phase0.test.mjs`.
<!-- rotate:end -->
