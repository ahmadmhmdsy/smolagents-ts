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

## 2026-12-10T14:20:00+03:00 — Phase 0 closed by the live smoke; Phase 1 probe: 48/48 fenced, 0 native markup

**State.** Phase 0 is live: the 13:37 restart runs plugin 1.0.1. One `smolagents_run` smoke returned 6,292 tokens, a 2,842 ms wall, 1 action step, 4 memory steps and an artifact dir, with the six-tool plane, the inherited 12,169-char pack and `clamped:false`. The Phase 1 format probe is done: 6 sessions x 8 streaming turns gave 48/48 fenced replies, 0 native-markup replies, 0 transport errors; the reasoning echo returned 200 with and without `reasoning_effort:"max"`. Only the T-103 wiring smoke remains in Phase 1.

**Did.** Exported `DEFAULT_INSTRUCTIONS`; appended the Phase 1 pre-registration; added `test/format-probe.mjs` (real CodeAgent prompt + six fake tools, resumable after the 120 s runner deadline killed the first attempt at turn 40); wrote the probe run under `.dsh/prodbench/2026-12-10/phase1/`; closed T-98/T-102.

**Verified.** Smoke: answer "4", state success, 6,155 in + 137 out = 6,292, wall 2,842 ms, memorySteps 4, limits 60/900000, childPlane six, pack sources AGENTS.md+CLAUDE.md+packages/core/AGENTS.md sha256 87e05518…; run.json and trace.json carry the new fields. Probe: 118,820 input + 6,738 output = 125,558 processed, no cache; echo 1.43 s plain, 1.34 s effort-max.

**Unverified / open.** The probe used the base child prompt (9,612 chars) without the 12 K parent pack, so it bounds the template+format-line tax only; n=6; one route/model; no file executed. The Z smoke has not run.

**Next.** Run the T-103 Z wiring smoke (type repair at `bd26cb4`, n=2/arm, bridge child vs DSH Standard, reject-only); G1 then decides Phase 2.

**Blockers.** T-103 spend (≤4 short runs) under the earlier yes; T-97 package release and T-99 stay owner/suspended.

**Artifacts.** `docs/reports/2026-12-10-phase1-format-probe.md`, `.dsh/prodbench/2026-12-10/phase1/{probe.json,probe-raw.jsonl,echo.json}`, smoke dir `…/dsh-smolagents-runs/56735324-012b-4c0d-876e-7461f391d38f`.

## 2026-12-10T13:35:00+03:00 — Phase 0 bridge truth/safety implemented: 19 offline tests green; 1.0.1 reinstalled, GUI restart pending

**State.** Phase 0 of the v1.1 plan is implemented in `E:/dsh-plugins/dsh-smolagents` at 1.0.1. A failed child now returns the tokens it spent, the measured wall, the error and its artifact directory; delegation doors are denied by name and a nested child is refused at depth 1; the parent's instruction pack is inherited after the format line; effective limits are echoed with `clamped`; `reasoningEffort` is forwarded; the patch carries the six-tool plane and an opt-in persona. All 19 offline tests pass. The profile was reinstalled with the new build, but the running GUI still has 0.1.0 in memory: one restart is the remaining gate.

**Did.** Changed `src/bridge/runner.ts` (failure result, measured ledger, limits echo, wall 900 s, ALS depth bound, `modelOutput`/`modelOutputs`, artifact fields), `src/bridge/tools.ts` (deny list, `childTools` plane, diagnostics), `src/bridge/model.ts` (reasoning passthrough, capabilities), `src/bridge/instructions.ts` (new pack collector), `src/tool.ts` (failure-as-result, additive schema, renderer), `src/provider.ts` (pack, failure diagnostic), `src/host.ts` (comment), `cordis.patch.yml` (host limits/plane, delegate row removed, standard parity rows, persona/description), `README.md`; added `test/phase0.test.mjs` (A1-A11). Reinstalled the profile copy (pnpm treats the file snapshot as unchanged; it required remove+add) and kept a backup.

**Verified.** `cd E:/dsh-plugins/dsh-smolagents && npm test` → 19 pass, 0 fail; the 9 installed `dist/*.js` hashes equal the source build; installed version 1.0.1 and its patch carries `maxWallMs: 900000` + `childTools`; backup at `C:/Users/AhmadMhmoud/.dsh/profiles/web/.dsh-smolagents-backup-20261210-133009`; docs validator 0 errors.

**Unverified / open.** No live smoke and no model call spent; the running session still uses the old build until restart; T-98/T-102 stay in_progress until the restart and one `smolagents_run` smoke returns nonzero tokens, a wall and an artifact directory; Phase 1 has not started.

**Next.** Restart the GUI, run the one small smoke, then start Phase 1 (T-101 probe + T-103 wiring smoke) under its own token yes.

**Blockers.** GUI restart (owner); Phase 1 spend (owner); T-97 package release (owner); T-99 suspended.

**Artifacts.** `docs/reports/2026-12-10-phase0-bridge-implementation.md`, `E:/dsh-plugins/dsh-smolagents/test/phase0.test.mjs`, backup path above.
<!-- rotate:end -->
