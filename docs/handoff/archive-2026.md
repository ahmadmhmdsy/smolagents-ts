# Handoff archive -- 2026

Rotated entries, newest first. Rotation moves; it never deletes.

---

## 2026-12-10T18:45:00+03:00 — condensation council ruled: native is safer, not the same result; the 0.4.0 design awaits the owner's yes

**State.** Six offline seats ruled native `condensation` is not the same result as `dsh-autocompact` or `auto-compact`. It is the same design class as dsh-autocompact (engine-owned, non-destructive), safer on the stored run, weaker on knowledge and cost; auto-compact is host-owned and not portable. Step Zero (simulated): E1 −58.6% total tokens, E2 loses a needed fact, E3 summarizer spend invisible (~48% under-report), E4 break-even 2 naive vs ~7 cache-aware, E5 ~3,205-token floor. No code changed; T-106 awaits the owner's yes on defaults.

**Did.** Ran Step Zero (E1–E5, 5/5 pass), wrote `00-brief.md`–`07-verdict.md` under `.dsh/nativebench/2026-12-10/condensation-council/`, the comparison report, refined plan Phase 5 and T-106/T-107, and updated T-106's evidence.

**Verified.** `bench/step-zero.test.ts` 5/5 green offline; `bench/results.json` written; no provider call or install; no package test run (no package file changed).

**Unverified / open.** No provider-measured number; real summarizer fidelity; provider cache/TTL; DSH live config; commit-order crash window; the bridge builds the child without `condensation` (`runner.ts:474-485`).

**Next.** Owner answers the report's seven default questions; then implement 0.4.0 offline (accounting first).

**Blockers.** Owner yes on defaults (T-106); a separate 0.4.0 release yes; T-97 GUI restart still open.

**Artifacts.** `docs/reports/2026-12-10-condensation-comparison-council.md`, `.dsh/nativebench/2026-12-10/condensation-council/07-verdict.md`, `.../bench/results.json`.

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

## 2026-12-10T12:45:00+03:00 — bridge/package council: truthful ledger and bounded child first; ceiling deferred; T-99 suspended

**State.** Council ruling and plan delivered. Answer: fix the instrument and the child's safety first, plugin-only (no package release); improve context and audit; defer the converter and the ceiling until cheap evidence; suspend T-99 until a child-attributed Task A pass and a provider usage channel exist.

**Did.** Mode C Qiyas Council (5 seats, brief, revision, cross) under `.dsh/nativebench/2026-12-10/council/`; wrote the council report and the v1.1 plan (Phase 0 plugin-only, Phase 1 cheap evidence, Phase 2 ceiling minor, Phase 3 child-attributed gate, Phase 4 later); updated T-96/T-97/T-98/T-99/T-101, added T-102/T-103. Docs only; no code or benchmark change.

**Verified.** Ceiling is a package constant (`packages/core/src/session/budget.ts:23-28,95-114`); bridge drops `providerOptions`/reasoning (`src/bridge/model.ts:120-145`); repair branch exists (`multi-step-agent.ts:1226-1245`); failure path zeroes usage and keeps no reply (`src/bridge/runner.ts:247-276`); child plane = parent minus `smolagents_run` (`src/bridge/tools.ts:38-49`); the approval README claim is contradicted by `core/tools/src/index.ts:1512-1519`; the parent pack is reachable as `agent-instructions` messages; the hidden test asserts a contract the prompt omits.

**Unverified / open.** No live run; Phase 0 tests not implemented; the bundle was not reinstalled; owner gates unanswered (reinstall/restart, Phase 1 spend, Phase 2 release/ceiling, Phase 3 spend, one door).

**Next.** Owner yes to Phase 0: rebuild and reinstall `E:/dsh-plugins/dsh-smolagents`, restart the GUI, run `npm test` there; then Phase 1.

**Blockers.** T-99 suspended; T-96 frozen until G2; T-97 needs the package-release yes; T-101's converter needs the Phase 1 corpus.

**Artifacts.** `docs/reports/2026-12-10-bridge-package-council.md`, `docs/plans/2026-12-10-bridge-package-v1-1-plan.md`, `.dsh/nativebench/2026-12-10/council/`.

## 2026-12-10T08:25:00+03:00 — three-rig comparison: the raw package dies at the 1M ceiling; keep the bridge, expand format/budget/model seams

**State.** Task A (MCP structured-content validation, `bd26cb4`, one hidden test, one route) now has a harness-free package arm beside the published ones: raw package at the shipped 1M ceiling **3/7 fail**, 224.0 s, 30 action turns, 20 tool calls, 102,525 billed / 965,245 processed, **0 files changed** (died `limitTotalTokens` before its first edit); same runner at 5M **2/7 fail**, 803.9 s, 54 turns, 88 calls, 136,943 / 3,081,839, 8 files +144/−8 — it finished but invented the error contract (`extends MCPError`, no `server`, wrong ctor) instead of the repo's `MCPToolError` subclass. Standard native **pass** (660.5 s, 31 steps, 46 calls, 115,019 / 2,397,899); bridge forced **pass** (919.6 s; parent 136,787 + child 59,066 billed; combined 3,863,565 processed; child died at the same 1M cap after 10 edits/2 writes). Both package runs that edited first did so at ~0.2–0.68M processed; the one allowed to finish needed 3.08M — the ceiling is the binding constraint, for raw and bridge alike (T-97 premise confirmed, ~3x headroom needed).

**Did.** Built and ran the harness-free runner (`.dsh/nativebench/2026-12-10/runner.mjs`: package loop, 6 worktree-contained tools, bridge `DEFAULT_INSTRUCTIONS` verbatim, no harness), two budgets (shipped 1M; runtime-mutated 5M ceiling, no source change), graded both worktrees; audited the 2026-12-09 arms and the DSH anatomy via teammates; wrote `docs/reports/2026-12-10-package-three-arm-comparison.md` (mechanism map, metrics, F1–F8, wrap/bridge/expand recommendation); added T-101 and gated T-99 on it, cited the report in T-97/T-98.

**Verified.** Grades: shipped raw exit 1, 3/7 hidden fail (identical to base precheck, 0-file diff); 5M raw exit 1, 2/7 fail, 5/7 pass; both `grade-*.json` under each run root. Published arms re-derived exactly (auditor: deltas 0; Creator+PTC corrected to 251,056 / 4,334,000 with its hidden verifier child). Hidden-test contract read directly: `new ToolOutputValidationError(msg, toolName, server, value)`, `instanceof MCPToolError`, fields `name/toolName/server/value`. Format mismatches observed 13/30 (shipped raw), 5/27 (child), 0/54 (5M raw); controlled probe 2/4 non-stream, 4/4 stream contained DSML native markup.

**Unverified / open.** n=1 per arm; the 1M and 5M raw runs are different samples, so the 3.08M figure includes model luck; the raw tool plane is a hand-written 180-line runner, not a shipped deployment; Standard ran the shipped web profile (94 tools incl. `smolagents_run`, unused; ~48.4K chars injected instructions), not a bare preset; the bridge's child approval-gate claim is documented, not re-tested; no dollar price claimed.

**Next.** T-98 (failure-path accounting) then T-97 (configurable ceiling) — both are gates for any package-as-subagent number; then T-101's format probe (n≥6) and the format/model-options expansion; only then T-99's Step Zero under a raised, configured ceiling with the same instruction pack and tool plane on both sides.

**Blockers.** Owner yes for the T-97 ceiling change and GUI restart; owner read of the comparison recommendation; T-99 gated on T-97/T-98/T-101; T-96 must not refreeze a package arm before the format tax is fixed.

**Artifacts.** docs/reports/2026-12-10-package-three-arm-comparison.md; .dsh/nativebench/2026-12-10/{runner.mjs,memos,evidence}; .dsh/prodbench/2026-12-09/{raw,raw-uncapped} run roots + grade JSONs; child 4c1cda31.

## 2026-12-09T21:50:00+03:00 — council: fair child accounting and routing sub-agents through the package

**State.** Fair totals include the child: forced arm 195,853 billed / 3,863,565 processed / 36+27 model turns / 57+31 tool calls / 919.6 s, child 209.7 s (22.8%), 59,066 billed / 959,930 counted, 27 action turns; the other arms spawned zero children, so the ranking stands and forced is +70% billed vs Standard, +103% vs the autonomous arm, 4.0x its wall. The child died at the 1M ceiling and the failure artifact reported zero usage; recovered by summing the trace (T-98).

**Did.** Council (Mode C, docs/reports/2026-12-09-subagent-routing-council.md) ruled: survive T-98 accounting, T-97 ceiling raise, and P1 — repoint the Smolagents preset's subagent row at provider smolagents; downgrade a host-plane delegate to opt-in after a recursion guard; suspend spawn-child-with-Smolagents-preset; drop shipped-preset overrides and Agent Teams-via-provider (teams need continuable children; the continuation manager owns their turns). Added T-98/T-99/T-100 and the fair table to the pilot report.

**Verified.** Child trace 29 entries sum to 959,930 processed and 44,751+14,315 billed; run.json has zeros on the error path; installed patch has provider=spawn/spawn/smolagents; agent-team config freshProvider=spawn and continuable spec types.

**Next.** T-98 error-path usage/timing first; then owner yes for T-97; then one forced retest under the council's Step Zero rule before T-99/T-96.

**Artifacts.** docs/reports/2026-12-09-subagent-routing-council.md; docs/reports/2026-12-09-prodbench-pilot.md; child 4c1cda31.

## 2026-12-09T21:25:00+03:00 — production pilot: every preset solves task A; autonomous delegation 0/1; child capped at 1M tokens

**State.** Four live-GUI arms ran task A (MCP structured-content validation, base `bd26cb4`, fresh worktree, hidden test): Standard **1/1** (660 s), Creator + PTC **1/1** (811 s), Smolagents CodeAgent autonomous **1/1** (232 s, **0 child calls**), Smolagents forced **1/1** (920 s). The autonomous preset had the strict persona and tool schema and still worked directly; the forced child wrote the implementation then died at `limitTotalTokens` (29/60 steps, ~960K tokens) and the parent recovered and passed. Parent billed tokens 115.0K / 136.0K / 96.4K; forced 136.8K + 59.1K child.

**Verified.** Four hidden-test grades exit 0 (155/155 ×3, 159/159); child artifact `4c1cda31…` says `error — The run reached its budget (limitTotalTokens)`; `packages/core/src/session/budget.ts:26` is the hard 1_000_000 ceiling; transcripts confirm 0 / 1 `smolagents_run` calls.

**Next.** Owner decision on T-97 (raise/expose the ceiling, set host-row `maxTotalTokens`, restart), then one forced re-test before T-96 refreezes. T-97 gates T-96; n=1 per arm, no dollar price claimed.

**Artifacts.** `.dsh/prodbench/2026-12-09/`; `docs/reports/2026-12-09-prodbench-pilot.md`; sessions `0458ef5f`, `4cad1210`, `fd0dbb93`, `fd461983`.

## 2026-12-07T22:55:00+03:00 — live validation passed; T-92 refrozen; the runner was damaged by a truncated edit

**State.** Live GUI validation passed: neutral task on Smolagents CodeAgent delegated unprompted; child success 13 steps / 31,784 in / 12,779 out / 140 s; parent verified 58 files / 11,453 lines (artifact `fafe3579`). T-92 prereg amendment committed (`2868d21`): new run root `2026-12-07`, parent cap 2,000,000. **Incident:** while editing `.dsh/bench/run-bench.mjs`, `read` returned only ~50 KB of the ~70 KB file; the write truncated it (1280 of ~1800 lines), so the runner has a syntax error. The 2026-12-06 manifest/runs are intact and no scored tokens were spent. T-95 opened to rebuild the runner; T-92 is blocked on it.

**Verified.** Live GUI card + child run.json; prereg commit; T-92 dry-run fails only at the runner's syntax, not at any prereg check.

**Next.** T-95 rebuild; `--dry-run` + `--verify` green; then T-92 scored run.

**Blockers.** T-92 blocked by T-95.

**Artifacts.** `.dsh/bench/2026-12-06/` untouched; `.dsh/bench/2026-12-07/` not created.

## 2026-12-07T22:46:00+03:00 — live GUI final validation passed: the delegation-first preset delegates unprompted

**State.** After the owner's restart the live `web` GUI ran the neutral task on **Smolagents CodeAgent** with no mention of the tool: it read the project instructions, ran one inventory command, then called `smolagents_run` unprompted. Child **success**: 13 steps, 9 child tool calls, 31,784 in / 12,779 out, 140 s, artifact `fafe3579-b5e3-4d5b-a96f-756fc6ff004e`. Parent verified independently: 58 files / 11,453 lines, top three 2,592 / 611 / 541 with 7 / 9 / 39 exported names (re-export nuance explained); 9 parent steps, 411K parent tokens, no workspace changes. The `maxWallMs` cap build was live. T-93 is closed on live evidence; adoption gate is complete.

**Verified.** Live GUI card + run.json of `fafe3579`; session `session-7362b661-c8e7-43ba-bc32-21ad8379b086`; parent's own counters.

**Next.** T-92: refrozen, cap-corrected 18-run benchmark (only source of a package-vs-baseline number).

**Blockers.** None.

**Artifacts.** `smolexp` on 3081; child run `fafe3579-…` in `%TEMP%\dsh-smolagents-runs`.

## 2026-12-07T22:40:00+03:00 — T-94 done: the bridge now caps the whole child run

**State.** `RuntimeConfig.maxWallMs` (default 600,000 ms) is enforced two ways: an `AbortController` timer that aborts the child run, and a per-generation deadline check that throws before the next model call. A failure keeps its artifact and the error names the cap. The new slow-child test is in `test/bridge.test.mjs`; 8/8 pass. `smolexp` and `web` copies refreshed. Next: restart the live GUI once for the final neutral-task validation, then T-92.

**Verified.** `npm run build` + 8/8 tests. Not verified: the live GUI path (needs the restart).

**Next.** Owner restart; final live-GUI validation (neutral task must delegate unprompted); T-92.

**Blockers.** Final GUI validation needs the restart.

**Artifacts.** `E:\dsh-plugins\dsh-smolagents` (runner + test); T-94 done.

## 2026-12-07T19:36:00+03:00 — adoption gate passed 2/2; native agent dropped; a missing wall-clock cap surfaced

**State.** In `smolexp` (port 3081) the delegation-first preset (strong "delegation is the default" persona + host row `maxSteps: 60`) delegated unprompted on both neutral live tasks. Task A child succeeded (16 steps, 32,120 in / 14,603 out, 224 s); the parent verified 58 files / 11,453 lines itself, 396K parent tokens vs 516K direct. Task B delegated too, but its child ran >23 min and held the parent tool call; it was stopped. Root cause: `RuntimeConfig` has per-action timeout and step cap but **no total wall-clock cap**. T-94 now covers `maxWallMs`. T-93 is done; native agent is dropped per the council gate.

**Verified.** Delegation 2/2 unprompted (tool card visible, child artifacts for task A); parent verification of task A numbers. Not verified: task B answer, live main GUI (needs restart).

**Next.** Implement `maxWallMs` (T-94), refresh the web profile copy, then the single live-GUI validation and T-92.

**Blockers.** Final GUI validation needs a restart after T-94.

**Artifacts.** `smolexp` server on 3081; child dirs 84f4f0f6 (task A); T-93/T-94 rows.

## 2026-12-07T17:52:00+03:00 — adoption diagnosis: the tool was invisible outside the preset, and a soft prompt does not change routing

**State.** Owner reported another project's agent never used `smolagents_run` unless told. Cause: the tool was mounted only by the Smolagents preset (host row disabled), so standard-preset and spawned agents had no such tool. Even with it mounted, a neutral prompt under a soft persona delegated 0 times (18 pwsh calls), a blanket "must delegate" persona made it delegate, but the child then errored at 31 steps (budget), and the calibrated persona delegated 0 times (14 pwsh) — prompt wording alone is fragile. T-93 now covers the availability fix (host-plane tool enabled for every agent) and the persona/tool-description rewrites; profile copies refreshed. Live neutral test blocked on the next restart, and a structural routing decision is open if the live test still delegates 0.

**Did.** Ran three headless adoption experiments in `.dsh/adopt/` (explicit call success: 11 steps, 8 calls, 10,042 in / 4,197 out; soft persona: 0 delegation; strict persona: 0 call), enabled `smolagents-run-host`, removed the preset's duplicate tool row, refreshed `web` and `smolbench`.

**Verified.** Host mount works headlessly and the child succeeds with its artifact dir. Not verified: live GUI adoption, which needs the restart (T-93).

**Next.** After restart: one neutral live GUI task on the Smolagents preset and one on the standard preset (tool visible, no explicit instruction); record which calls what.

**Blockers.** T-93 needs a DSH restart.

**Artifacts.** `.dsh/adopt/overlay*.yml`, `prompt2.txt`; `C:\Users\AhmadMhmoud\AppData\Local\Temp\smol-adopt*`; plugin patch `E:\dsh-plugins\dsh-smolagents\cordis.patch.yml`.

## 2026-12-07T17:26:00+03:00 — T-91 closed: the patched build works in the live GUI

**State.** After the owner's restart the live GUI ran the broad task through Smolagents CodeAgent on the patched build. Child success (14 steps, 4 child tool calls, 28,011 in / 9,480 out), 58 files / 11,453 lines (10,605 non-blank), parent verified with glob + pwsh + GCI, artifact dir c93b539d, session 5dc8d555. T-91 is done. Open work: T-92 (cap-corrected benchmark rerun).

**Did.** Ran the patched GUI task, captured the screenshot and run artifacts, closed T-91 with evidence.

**Verified.** GUI card and final answer; child run.json; parent cross-check. Not verified: any benchmark comparison (T-92).

**Next.** T-92 refrozen rerun with a cap sized from observed need and child usage surfaced.

**Blockers.** None.

**Artifacts.** docs/reports/2026-12-06-dsh-smolagents-status.md; .dsh/spike/2026-12-05-dsh-bridge/evidence/gui-10-t91-success.png.

## 2026-12-06T20:45:00+03:00 — the T-90 matrix ran; its cap, not the package, decided the comparison

**State.** All 18 runs attempted in 54 minutes: **1/18 pass** (B2-task-b repeat 2). Ten runs hit the pre-registered 600k parent-token cap, five of six B0 and five of six B1, while B2 sat at 25k-131k; two B0/B1 runs used 0 tokens (unexplained transport failure). The verdict is written: no B2-vs-B0 or B1-vs-B2 attribution while the cap binds the controls; child token usage is absent from the ledger by design. T-90 is done as attempt+honest report, T-92 opened for a refrozen cap-corrected rerun.

**Did.** Ran the frozen matrix with the runner, kept every run, wrote docs/reports/2026-12-06-dsh-benchmark.md from summary.json.

**Verified.** 18 run dirs with transcripts/diffs/grades; hidden-test verification fail-on-base pass-on-impl; the single pass's diff touches only the task prefix. Not verified: any capability claim (refused), T-91.

**Next.** T-92 refrozen rerun (raise cap, surface child usage); T-91 clears after a restart.

**Blockers.** T-91 needs a DSH restart.

**Artifacts.** docs/reports/2026-12-06-dsh-benchmark.md; .dsh/bench/2026-12-06/.

## 2026-12-06T19:02:00+03:00 — T-90 pre-registration frozen; the web bundle copy is refreshed

**State.** The two contracts are implemented and gated (commits 1fd5c17, 8966f0f; CI green). The T-90 pre-registration is committed at docs/reports/2026-12-06-dsh-benchmark-preregistration.md, freezing two tasks (MCP structured-content validation; per-run executor factory), arms B0/B1/B2, caps, stop rule, metrics and artifact layout before any scored run. The web profile's dsh-smolagents copy is refreshed on disk to the patched build (grounding rules, 30-step default, failure artifacts); the running GUI still has the 21:34 build in memory, so T-91 needs one restart.

**Did.** Ran the full pnpm gate green (exit 0), updated the parity example to the 0049 contract, refreshed the web profile copy, wrote and committed the pre-registration.

**Verified.** pnpm gate exit 0; CI on 8966f0f success; web copy timestamp 22:09 with grounding text present. Not verified: any scored run (none started), T-91 in the GUI.

**Next.** Build hidden tests plus the bench runner under .dsh/bench/, then run the interleaved 18 runs and write the report. T-91 clears after the next restart.

**Blockers.** Runs wait on the runner and hidden tests; T-91 waits on a restart.

**Artifacts.** docs/reports/2026-12-06-dsh-benchmark-preregistration.md.

## 2026-12-05T23:35:00+03:00 — decision 0049 accepts both contracts; implementation is running

**State.** The owner accepted both recommendations. Decision 0049 fixes MCP structured-content validation (`ToolOutputValidationError` on the normal tool path when `structuredOutput: true` and a schema is present) and a shipped per-run `QuickJSExecutor` factory so `agent.run()` is repeatable. T-87 is done by that record and T-90 moved to in progress. Implementation of both contracts is delegated with instructions to test, add a changeset, commit and push; the Lead still owes the handoff/report update after it lands.

**Did.** Recorded 0049 (ab6e5dd), settled T-87 with evidence, moved T-90 to in progress, fixed the task table to 0 validator errors.

**Verified.** Decision committed; docs validator 0 errors; format green on 9b2d6dd. Not verified yet: the implementation, its tests, or CI on this round.

**Next.** Review the implementation commit and its gate result, freeze T-90's pre-registration, then run the 18 runs. T-91 needs a DSH restart.

**Blockers.** None for T-90; T-91 waits on the restart.

**Artifacts.** docs/09-decisions/0049-enforce-structured-content-and-ship-a-per-run-executor-factory.md.

## 2026-12-05T22:35:00+03:00 — T-89 closed; the live preset works, and the patched build is proven headless

**State.** T-89 is done. The live GUI Smolagents CodeAgent preset ran a real task (narrow: child 58, 6 steps, card and artifacts); the broad task's failure was diagnosed and fixed (grounding rules, 30-step budget, failure artifacts), and the patched build passes the broad task headless (12 steps, 8 child tool calls, 58 / 11,386, parent-verified). T-91 (pending) tracks the patched GUI rerun after the next restart. T-90 is next.

**Did.** Closed T-89 on the owner's continue, recorded the verdict and the carry-over.

**Verified.** GUI narrow success; headless broad success on the patched build; 7/7 tests; docs valid. Not verified: the patched build inside the live GUI.

**Next.** T-90: commit the benchmark pre-registration, then run the approved 18-run comparison; T-91 when a restart happens.

**Blockers.** None for T-90; T-91 needs a DSH restart.

**Artifacts.** docs/reports/2026-12-05-dsh-smolagents-real-task.md.

## 2026-12-05T22:12:00+03:00 — the live preset ran two real tasks in the GUI

**State.** T-89 in progress. After the owner's restart, the live GUI picker ran the Smolagents CodeAgent preset twice. A narrow task succeeded (58, 6 steps, 1 child tool call, artifact dir 780fcd1a, session 7ed1d905); a broad combined task failed in the child (20-turn budget) while the parent verified 58/10,543 itself (session d35882c5). The failed child left no artifacts, and a headless re-run exposed why: a glob call returned "No files found", the child read its length (14) and fabricated a file list. Three fixes followed: grounding rules (never invent; inspect a result's shape; report or retry a failed call), a 30-step default budget, and failure artifacts for thrown runs. Patched build headless: success, 12 steps, 8 child tool calls, 58 / 11,386 (10,543 non-blank), run 7f3c1927.

**Did.** Two live GUI real tasks, parent-verified numbers, failure diagnosis, three bundle fixes, headless re-proof, evidence and report.

**Verified.** Live GUI narrow success with card and artifact; parent-verified counts; patched headless broad success; 7/7 offline tests. Not verified: the patched build in the live GUI (needs one more restart), or the owner's verdict.

**Next.** Owner decision: accept Run B + headless re-run for Phase 3, or restart once more and rerun the broad task in the GUI. Then T-89 close-out and T-90.

**Blockers.** The restart and the Phase 3 verdict are the owner's; T-90 gated on T-89.

**Artifacts.** docs/reports/2026-12-05-dsh-smolagents-real-task.md; .dsh/spike/2026-12-05-dsh-bridge/evidence/{gui-09-gui-success.png,gui-success-run/,headless-real-task-4.jsonl}.

## 2026-12-05T21:52:00+03:00 — a live preset, a first real task, and a dropped system prompt

**State.** T-89 is in progress. The bundle is installed live in the `web` profile through `plugin_manager install_bundle` (`applied`), and the **Smolagents CodeAgent** preset is selectable in the GUI picker after three composition fixes (bare package name for the scoped tool row, `maxDepth: provider-managed` on the delegate row, dropped Host-only `modelSelectionSettings`). The first real GUI task then failed in the child: it emitted Python, 16 steps, 0 tool calls, answer `hello`. The bridge dropped `role: 'system'` messages, so the child never saw its JavaScript instructions. Fixed in `model.ts` with a regression test; the same task headless now succeeds (10 steps, 6 child tool calls, 58 files / 11,386 lines, 9,759 in / 5,796 out).

**Did.** Live install, preset probe and three fixes, real GUI task, root-cause and fix, headless re-run, evidence and the report.

**Verified.** Probe roster with no `broken` field; picker screenshots; `headless-real-task.jsonl`; run artifacts. Not verified: the fixed build in the live GUI (toggle answers `restart-required`/`unmanaged-plugin`), the owner's real task, T-90.

**Next.** Restart DSH, select Smolagents CodeAgent, run the same real task in a fresh GUI session, record card/answer/artifact, then the owner verdict; then T-90.

**Blockers.** The GUI restart is the owner's action; T-90 gated on T-89.

**Artifacts.** docs/reports/2026-12-05-dsh-smolagents-real-task.md; .dsh/spike/2026-12-05-dsh-bridge/evidence/{preset-probe2.stderr.txt,headless-real-task.jsonl,real-transcript.md,gui-04-presets-after.png}.

## 2026-12-05T21:10:00+03:00 — bundle v1 loads in an installed profile and runs one task

**State.** T-89 is in progress. The bundle at E:\dsh-plugins\dsh-smolagents is built and tested: HarnessModel over ctx.llm.stream, JSON-Schema->zod, bridged tools, a CodeAgent runner with run.json/trace.json/transcript.md, smolagents_run (preset row plus a disabled host row), the smolagents SubagentProvider, the preset patch and the README. A fresh smolbench headless profile installed it and ran one task on opencode-go/deepseek-v4.1-flash: exactly one smolagents_run call/result pair (BRIDGE-INSTALLED-OK, success, 5 steps, 144/325 tokens), the parent answered BRIDGE-PARENT-DONE, three artifacts written.

**Did.** Built the bundle; fixed two install defects (the harness rejects timeoutMs 0, and a file: bundle copy does not refresh on pnpm install --force); created the smolbench profile; wrote the bundle report.

**Verified.** npm test 7/7 offline; raw headless JSONL; run/trace/transcript artifacts; pnpm install exit 0. Not verified: the preset row (headless has no agentPresets service, so it reports pending), the live web install, the owner's real task, the provider over a real route, approval semantics.

**Next.** Install into web (backup, one bundle row, restart), select Smolagents CodeAgent, run one real task in the GUI, record it; then T-90.

**Blockers.** T-90 is blocked by T-89; the preset/web phase needs the live GUI.

**Artifacts.** docs/reports/2026-12-05-dsh-smolagents-bundle.md; .dsh/spike/2026-12-05-dsh-bridge/evidence/headless-bundle-2.jsonl; E:\dsh-plugins\dsh-smolagents\README.md.

## 2026-12-05T20:58:00+03:00 — Step Zero passed: a CodeAgent runs inside a harness turn

**State.** T-88 is done with raw evidence. A Cordis plugin mounted by a `--patch` overlay into the `headless` profile drove the published `@smolagents-ts` 0.2.0 packages inside a real turn: a `CodeAgent` ran its code-as-action loop over `ctx.llm.stream` and returned `bridge-ok` (62/187 tokens, 2647 ms); 27/27 standard tool schemas converted and a real `read` executed through `ctx.tools.execute`. Nothing is installed in a profile yet; T-89 starts from this.

**Did.** Probe plugin and two overlays under `.dsh/spike/2026-12-05-dsh-bridge/`, raw JSON under `evidence/`, `docs/reports/2026-12-05-dsh-step-zero.md`; T-88 done with evidence path, T-89 unblocked to pending; plan and tasks updated.

**Verified.** Exact `PROBE-OK` (the route 400s without a `sessionId`); 27/27 schemas; an unknown tool is a tool error, not a throw; QuickJS timeout 503 ms, abort 323 ms, dispose 4 ms; under `workspace-write` + `ask` the outside-workspace write and its escalated retry are both denied with no file created; one parent `tool_call`/`tool_result` pair per run.

**Unverified / open.** The installed layout with a restarted host; a human-answered approval (headless has none, only fail-closed recorded); child token accounting, step cards and resume stay design limits. Finding for T-89: delegated native calls run the tools runtime and sandbox, not the parent loop's interactive approval gate; v1 documents it, owner profile stays `never`. Headless disables the credential store, so smolbench restores those rows.

**Next.** T-89: build `E:\dsh-plugins\dsh-smolagents` (model bridge, tool bridge, runner, `smolagents_run`, provider, preset, tests), install into a new `smolbench` profile first.

**Blockers.** None for T-89; T-90 waits on it.

**Artifacts.** `docs/reports/2026-12-05-dsh-step-zero.md`; `evidence/probe-codeagent-1796492533281.json`; plan `docs/plans/2026-12-05-dsh-smolagents-integration-plan.md`.

## 2026-12-05T20:25:00+03:00 — the DSH bridge plan is approved; Step Zero starts

**State.** The owner approved decision 0048: one bridge core mounted as a visible `smolagents_run` tool, an external `SubagentProvider`, and a selectable "Smolagents CodeAgent" preset, with the child model on the harness route and a pre-registered three-arm benchmark. The approval allows tuning or changing the solution if the real-task test shows it lacking. Nothing is implemented or installed yet.

**Did.** Decision 0048 and its index row; `docs/plans/2026-12-05-dsh-smolagents-integration-plan.md`; T-88 (in progress), T-89 and T-90 (blocked by the phase before); the session claim.

**Verified.** Validator with the baseline: no errors, no new warnings; `python scripts/rotate.py --check` clean; prettier clean; `python scripts/selftest.py` 33 tests OK.

**Unverified / open.** The whole bridge: `ctx.llm.stream` with tools, schema conversion, nested approval and denial, abort and dispose, installed-layout QuickJS and parent-log isolation are T-88 probes, not facts.

**Next.** T-88: the `smolbench` profile and plugin skeleton at `E:\dsh-plugins\dsh-smolagents`, the tsx import probe, then probe 1 with its raw output before feature code.

**Blockers.** None for T-88; T-89 and T-90 wait on the phase before.

**Artifacts.** `docs/09-decisions/0048-the-harness-integration-is-a-delegation-backend-and-a-preset.md`; `docs/plans/2026-12-05-dsh-smolagents-integration-plan.md`; `.dsh/council/` (internal).

## 2026-12-05T18:57:00+03:00 — CI, context and Pages confirm the demo commit

**State.** `2dac70a` carries the demo layer (nine demos, the runner, the scripts, README, WALKTHROUGH, the `tsx` devDependency and the lockfile) and is green on all three workflows.

**Did.** Pushed `abc3cc3..2dac70a`; no code changed after the gate run recorded in the entry below.

**Verified.** CI 47538620153 (3m49s), context 47538620198 (11s) and Pages 47538986849 (40s) all success on `2dac70a`.

**Unverified / open.** Nothing for this change. T-87's two contracts remain open.

**Next.** T-87: decide MCP `structuredContent` validation and the per-run executor factory.

**Blockers.** None.

**Artifacts.** `examples/upstream-parity/README.md`; `examples/upstream-parity/WALKTHROUGH.md`; commit `2dac70a`.

## 2026-12-05T18:48:00+03:00 — the nine recreations are runnable demos with a walkthrough

**State.** `examples/upstream-parity` now has a second, human-facing layer beside the 25 tests: nine runnable demos, a shared transcript printer, a runner with a pass/fail summary, package scripts and a walkthrough. `abc3cc3` carried the tests; this session adds the demo layer and leaves T-87 (the two open contracts) pending.

**Did.** Added `demo/transcript.ts` (banner, step walker, usage, trace printer, direct-run guard), `demo/01`–`09` mirroring each recreation's run order, `demo/run-all.ts` (runs all, `--only=` filter, non-zero exit on failure), `demo:*` scripts and `tsx` as the example's devDependency; expanded `README.md`; added `WALKTHROUGH.md` with per-example upstream/question/run/what-to-watch/substitution sections; formatted the lockfile.

**Verified.** `pnpm --filter example-upstream-parity run demo`: 9/9 completed, exit 0. `pnpm vitest run --project example-upstream-parity`: 9 files, 25 tests, exit 0. Example typecheck and `pnpm exec eslint examples/upstream-parity` exit 0. `pnpm gate` exit 0 (`.dsh/gate-2026-12-05-demos.txt`): 208 files / 1,724 passed + 7 skipped, coverage 72 files / 834 tests, 13 tarballs 639.0 KiB, 265-page site.

**Unverified / open.** CI/context/Pages on this sha (checked after push). A demo's transcript is not asserted — the 25 tests stay the proof layer, so a demo can drift if both are edited apart. T-87 remains open (MCP structuredContent validation; per-run executor factory).

**Next.** Push and watch the three workflows; then settle T-87's two decisions.

**Blockers.** None for this work; T-85/T-86 remain owner/calendar gated.

**Artifacts.** `examples/upstream-parity/README.md`; `examples/upstream-parity/WALKTHROUGH.md`; `examples/upstream-parity/demo/run-all.ts`; `docs/reports/2026-12-04-example-parity.md`.

## 2026-12-05T00:25:00+03:00 — the parity work is committed green and CI confirms it

**State.** 58ed181 carries T-84: nine upstream examples recreated offline under `examples/upstream-parity` (9 files, 25 tests), the dated parity report, the README, the corrected MCP comment, T-84 archived and T-87 opened for the two contracts the report leaves open. Gate and all three workflows are green on that sha.

**Did.** Committed 32 files (2,816 insertions): the example project, the report and README, the `structuredOutput` comment correction in `packages/mcp/src/parameters.ts`, the handoff/tasks/memory records, and the lockfile importer. Pushed to main.

**Verified.** `pnpm gate` exit 0 (`.dsh/gate-2026-12-04-parity.txt`): 208 files / 1,724 passed + 7 skipped; coverage floors pass; format clean; 13 tarballs, 639.0 KiB; 265-page site. Validator 0 errors / 25 warnings; `rotate.py --check` exit 0. CI 47424574822, context 47424574878 and Pages 47425191148 all success on 58ed181.

**Unverified / open.** No live model, MCP server or benchmark traffic was used; no latency, cost or answer-quality claim. T-87's two decisions are unstarted.

**Next.** Start T-87: decide MCP `structuredContent` validate-vs-pass-through and whether a per-run executor factory makes QuickJS agent reuse repeatable.

**Blockers.** T-85 owner accounts and posting yes; T-86 calendar.

**Artifacts.** `docs/reports/2026-12-04-example-parity.md`; `examples/upstream-parity/README.md`; commit 58ed181.

## 2026-12-04T23:50:00+03:00 — nine competitor examples recreated, measured, and one MCP claim corrected

**State.** T-84 is done: nine of the eighteen examples counted from `huggingface/smolagents` at 96f33fa are recreated under `examples/upstream-parity/` and run offline. The comparison verdict is written and honest: parity on the agent loop, behind on ecosystem breadth, ahead on determinism, default isolation and typing. T-85 and T-86 remain owner/calendar gated.

**Did.** New private example project with nine files and a shared scripted-model helper: multiple-tools, text-to-SQL (node:sqlite), three-provider swap, MCP structured output, managed-agent inspection, async run/stream, BM25 RAG, sandboxed execution, planning (partial — no plan-edit seam). Fixed `packages/mcp/src/parameters.ts`: the structured-output comment claimed validation that the normal tool path does not perform; the pass-through is now asserted instead. README for the example project and the dated report written.

**Verified.** `pnpm vitest run --project example-upstream-parity`: 9 files, 25 tests, exit 0. Project typecheck, ESLint and Prettier clean. Reproduced gaps as assertions: QuickJS one-run dispose blocks a second `agent.run`; schema-violating `structuredContent` passes through unchanged.

**Unverified / open.** Full `pnpm gate` and CI on the commit are not run yet at this entry's time. No live model, MCP server or benchmark traffic was used, so no latency, cost or answer-quality claim is made.

**Next.** Run `pnpm gate`, commit and push the parity work, read CI.

**Blockers.** T-85 owner accounts and posting yes; T-86 calendar.

**Artifacts.** `docs/reports/2026-12-04-example-parity.md`; `examples/upstream-parity/README.md`; `packages/mcp/src/parameters.ts:59`.

## 2026-12-04T23:20:00+03:00 — the owner round landed and the example-parity work started

**State.** The executable half of the owner's 2026-12-04 round is done: decisions 0044-0047, coverage floors in the gate, the 64 KiB bundle ratchet, Prettier over the whole tree, provenance pre-registered. T-85 (owner accounts and posting) and T-86 (baseline on 2026-12-09) remain owner-gated; the competitor-example recreations are the only live work (T-84).

**Did.** 0044: only `LICENSE`/`NOTICE` are byte-frozen, and `docs/attribution.md` is live under its own Contract. 0045: the budget error carries the reason alone; the stale `errors.ts` comment is corrected. 0046: `@smolagents-ts/react` is on the core line, `react-ui` separate. 0047: coverage 89/80/93/90 after `test`, core gzip ceiling 72 to 64 KiB with a design erratum, `prettier --check .`, OIDC publish pre-registered for the first non-owner publish. The 438-file pass exposed a malformed single-backtick fence in `docs/plans/2026-10-14-s5-react-layer-plan.md` that made Prettier non-idempotent; repaired, lesson recorded. `.prettierignore` keeps generated trees, surfaces Prettier never touches, the byte-capped claims region, and the byte-compared fixture/guide pair. CI gained `pnpm coverage`.

**Verified.** `pnpm gate` exit 0 (`.dsh/gate-2026-12-04-owner-round-3.txt`): 1706 tests, coverage floors pass, format clean, 13 tarballs, 264-page site. Validator 0 errors / 24 warnings (one duplicate-facts warning from the pass; the baseline re-run is T-86); `rotate --check` 0.

**Unverified / open.** CI on the commit. The parity suite is starting from the fetched upstream matrix.

**Next.** Build and run the parity recreations, then write the honest comparison.

**Blockers.** T-85 owner accounts and posting yes; T-86 calendar.

**Artifacts.** `docs/09-decisions/0044`-`0047`; `docs/10-runbooks/gate.md` stages 3 and 6; this entry.

## 2026-12-04T19:20:00+03:00 — the first CI attempt on 9d8e587 failed once on a Windows process test

The first attempt of CI run 47370987941 on 9d8e587 failed one test in the windows job: `packages/exec-remote/test/executor.test.ts` — "does not let a guest print the bare marker to answer the step", assertion `expected undefined to be 'real'` — while the same suite passed twice on this host in the gate. `gh run rerun --failed` then passed, and context (47370987948) and Pages (47373070109) are green on the same commit. No cause was found; if it recurs the process backend's stdout line framing is the place to look. The test never touches the E2B backend, so it is not evidence about the chunk fix.

---

## 2026-12-04T18:55:00+03:00 — the E2B path ran live and found a real bug

**State.** The owner supplied `e2b_token` in `.env`; the live E2B path now passes all five checks (`node scripts/exec-remote-smoke.mjs e2b`: five ok, 2776 ms, exit 0, 2026-12-04) and T-70 closes.

**Did.** The first live run failed two checks: the guest printed its line and the step ended, but no final-answer frame reached the host. Cause: the vendor's `onStdout` callback delivers chunks, not lines, and one chunk carried two lines. The backend parsed every chunk as one line, so a frame in the middle of a chunk never matched. `packages/exec-remote/src/backends/e2b.ts` now buffers and splits chunks on newlines, flushing a trailing line, and a test feeds two lines in one chunk plus a frame split across chunks (exec-remote: 13 files, 110 tests). A patch changeset for `@smolagents-ts/exec-remote` is open.

**Verified.** `pnpm vitest run --project exec-remote` 110 passed / 7 skipped; package typecheck and build; the live smoke five for five; runbook row and docs/02 verification row written.

**Next.** The council's memos on O-08, O-14, O-15, O-16 and the O-10 settings are with the owner for yes/no. Nothing engineering is blocked.

**Blockers.** Owner round T-83.

**Artifacts.** `docs/10-runbooks/exec-remote-live-backends.md`; `.changeset/exec-remote-chunked-vendor-output.md`.

---

## 2026-12-04T18:20:00+03:00 — CI is green on the closing tree: T-82 is done

**State.** Commit 6faca65 is green in CI run 47357006486 (gate on Node 22/24/26, runtime matrix, Windows job, production audit), the context workflow 47357005837, and Pages 47357581162. T-82 closes with this record commit, which is docs-only.

**Did.** Six commits landed the effort: pack truth (`14488a8`), durability/security (`62e70ef`), adoption (`2c3aa26`), record (`ea009a1`), plan status lines (`6e10522`), workspace formatting (`6faca65`). The local gate was exit 0 with 1698 tests passed and 7 skipped; the validator 0 errors / 23 warnings; rotate and selftest clean.

**Verified.** The three workflow runs above on 6faca65; `.dsh/gate-2026-12-04-close.txt`; a clean `git status --porcelain` before this commit.

**Next.** Owner-held items only: the E2B key (T-70), the external announcement (O-15), repository settings (O-10), O-14 and O-08. The goal is complete.

**Blockers.** None engineering.

**Artifacts.** `docs/reports/2026-12-04-close-out-addendum.md`.

---

## 2026-12-04T17:50:00+03:00 — the review is closed: all four tracks landed, the gate is green

**State.** The 2026-12-04 review's tracks are done and 0.2.0 is live. The closing tree's gate is exit 0 (1698 tests passed, 7 skipped), the validator reports 0 errors and 23 warnings, and `rotate --check` and the selftest are clean.

**Did.** Three writers worked disjoint scopes. Truth: D-01 to D-14, Q-08, Q-09, Q-12, six new validator checks, decisions 0042 and 0043 (`docs/reports/2026-12-04-context-pack-truth-pass.md`). Durability: the 12-stage format gate, coverage measured at 90.27% statements, the bundle ratchet, SSRF DNS pinning plus a real local-server test, hosted-tool refusal under approval, and the digest cadence. Adoption: `typedoc` rendered inside `site:build` (626 pages), five guides and the migration page, community files, README refresh, and the adoption baseline. The Lead installed typedoc, kept the record, and ran the final gate.

**Verified.** `pnpm gate` exit 0 (`.dsh/gate-2026-12-04-close.txt`): `format:check` clean, 1698/1705 tests, build, publint, attw, pack-smoke (13 tarballs), docs site 259 pages and typedoc 626. `pnpm install --frozen-lockfile` passes. Validator 0 errors / 23 warnings; `rotate --check` exit 0; `selftest.py` 33/33.

**Unverified / open.** CI on the closing commit is the next reading, not yet taken. Owner-gated: T-70's E2B key, the announcement (O-15), repo settings (O-10), O-14 and O-08. Deliberately deferred: the 406-file formatting pass, A-03/A-06/A-07, a coverage threshold, and the bundle target (59.6 KiB gzip vs "<10 kB", recorded as a residual).

**Next.** Commit the four tracks, push, wait for CI and the context workflow on the final sha, then mark T-82 done and complete the goal.

**Blockers.** Only the owner-held items above; no engineering work blocks the close.

**Artifacts.** `docs/reports/2026-12-04-close-out-addendum.md`, `docs/reports/2026-12-04-context-pack-truth-pass.md`, `docs/reports/2026-12-04-adoption-baseline.md`, `.dsh/gate-2026-12-04-close.txt`.

---

## 2026-12-04T16:20:00+03:00 — 0.2.0 is published

**State.** 0.2.0 is live on npm for thirteen names, tagged, and released on GitHub. `main` is at 216cfd7 and its CI and context workflows are green.

**Did.** Versioned the tree, gated it (exit 0: 1686 tests, 13 tarballs, site 250 pages), committed and pushed the release commit f64cddc and two follow-ups (test stability, handoff rotation), then ran `pnpm changeset publish` at 16:16+03:00, pushed the tags, and created the GitHub release from `docs/reports/2026-12-04-0.2.0-release-note.md`.

**Verified.** The publish printed "Successfully published:" for all thirteen names and "Created git tags."; `npm view` answered 0.2.0 for the ten names and 0.1.2 / 0.1.1 / 0.1.1 for the patches after about four minutes. A clean consumer directory installed the facade (VERSION 0.2.0, 146 exports) and imported `/react`, `/models`, `/tools`, retrieval and models-gateway. CI run 47341109681 succeeded; the context workflow succeeded on the same sha.

**Unverified / open.** No live model-provider call was made for this release, the browser Pyodide path is still unproven, and T-70 still has no E2B key. The validator now reports 28 warnings locally, two of them from duplicate sentences in the generated changelogs.

**Next.** Open T-79 (context-pack truth), T-80 (durability and security residuals) and T-81 (adoption surface) in parallel with disjoint write scopes; T-82 closes the record.

**Blockers.** None.

**Artifacts.** https://github.com/ahmadmhmdsy/smolagents-ts/releases/tag/smolagents-ts%400.2.0, `.superpowers/publish-0.2.0.log`, `docs/10-runbooks/publish-0.1.0.md`, `docs/reports/2026-12-04-0.2.0-release-note.md`.

---

## 2026-12-04T15:45:00+03:00 — 0.2.0 prepared: blockers cleared, gate green

**State.** 0.2.0 was ready to version, not yet published. Nine changesets resolved to 0.2.0 for ten names and patches for the CLI, exec-remote and mcp; the local gate was green.

**Did.** Applied the review's P0 set: ws override (GHSA-37g9-w4hg-h9qr), `.claude/` and `/reports/` in `.gitignore`, 120 s Pyodide test and hook timeouts, `check-ci.mjs` asserting all four CI jobs, and changesets for the plugin host and the Gemini fixes. Wrote the review, the finish plan (T-78 to T-82), the runbook's 0.2.0 amendment and the release-note source.

**Verified.** audit --prod clean; ci:check 4 jobs; gate exit 0 (1686 tests, 13 tarballs); docs-site 25/25; validator 0 errors, 26 warnings; selftest 33/33.

**Unverified / open.** No CI run yet at that point, no live provider call and no registry publish; browser Pyodide unproven; T-70 has no E2B key.

**Next.** Version and release.

**Blockers.** None; the npm token sits in the gitignored `.env` as `npm_token` and was verified with `npm whoami`.

**Artifacts.** `docs/reports/2026-12-04-remaining-work-review.md`, `docs/plans/2026-12-04-finish-0.2.0-plan.md`, `docs/reports/2026-12-04-0.2.0-release-note.md`.

---

## 2026-11-12T10:00:00+03:00 — Upstream contribution: #1816 triage comment posted

- Posted the #1816 triage comment. It recommends #2239, which yields the max-steps step that memory holds. https://github.com/huggingface/smolagents/issues/1816#issuecomment-6826104861
- Upstream main is still 96f33fa. None of the watched threads has a reply yet.
- Next: the #1998 draft (section C of reports/upstream-triage-draft.md), on another day and with approval.

## 2026-11-11T18:00:00+03:00 — Upstream contribution: bug triage, #1849 comment posted

- Reproduced three zero-comment bugs on upstream main 96f33fa, offline with a scripted model:
  - #1998: a syntax error repeats the previous step's prints.
  - #1816: a duplicate ActionStep yield, and an UnboundLocalError at `max_steps=0`.
  - #1849: `from_dict` leaks the parent's settings into managed agents, even with no kwargs.
- Compared the 15 competing PRs by diff only. None was run.
- Posted the #1849 triage comment, which recommends #2534, or #2218 if `model=` should reach the children: https://github.com/huggingface/smolagents/issues/1849#issuecomment-6798697894
- Drafts for #1816 (recommends #2239) and #1998 (recommends #2048 or #2111) are in reports/upstream-triage-draft.md. Post them on later days; each needs approval.
- Gotcha: the upstream clone has an untracked `src/smolagents/.claude/` that its .gitignore doesn't cover. Keep it out of PR branches.

## 2026-11-11T08:00:00+03:00 — Upstream contribution: option 5 memory-condensation comment on issue #901 is posted

**State.** Nothing in this repo's packages changed. The owner approved, and we posted a [comment on issue #901](https://github.com/huggingface/smolagents/issues/901#issuecomment-6797764045), naming the TypeScript port in one line. It builds on hegu-1's point (compaction changes what the model sees, not what was recorded). It places compaction at `write_memory_to_messages()` (agents.py:758), which builds every model input. It proposes an append-only `CondensationStep` with covered step ids, soft and hard limits with a fallback summary, keeping the last k steps, and a pluggable summarizer. It links PR #2153 and offers a PR if a maintainer agrees with the shape. On purpose, nothing was posted to the hook threads (#2117/#2654/#2557, vendor-heavy; PR #2126 is open), skills (#1848) or async (#1342).

**Verified.** We read upstream `main` 96f33fa: :684, :832, :1284 and :1646 all go through `write_memory_to_messages`. Nothing was run.

**Unverified / open.** Upstream memory steps have no ids today, so the proposal would add them. No maintainer has replied in any option 5 thread.

**Next.** All 5 options are done. Watch #3135 (for status:accepted, then the test-only PR), #2686, #2687, #3016, #2724, #963 and #901. Any #901 PR waits behind the #3135 PR (one open PR at a time).

## 2026-11-10T17:30:00+03:00 — Upstream contribution: option 4 design comment on PR #963 is posted

**State.** Nothing in this repo's packages changed. The owner approved, and we posted a [comment on PR #963](https://github.com/huggingface/smolagents/pull/963#issuecomment-6770349035), IlyaGusev's tool-images-as-observations PR. It names the TypeScript port in one line. The comment answers aymeric-roucher's 2025-07 accidental-trigger objection with four points: tools opt in, images are collected at call time, the model is checked before the run, and each image stays on its own step. It closes with a list of related threads: #1184, #3025, #3007/#2725, #1368 and #2393. We chose this over a new RFC issue because about 10 media issues are already open and most are claimed.

**Verified.** `repro_opt4.py` (session scratchpad) ran on `main` 96f33fa with a fake model. A 4-step `run(images=[img])` sends 1, 2, 3, then 4 image items, because agents.py:574 puts the run's images on every `ActionStep`. This is the mechanism behind the already-reported #1487 (PR #1439).

**Unverified / open.** The PR #963 branch was not run. The comment says the design is "shipped" in the port, but T-56 is still unmerged on `release/0.2-multimodal`.

**Next.** Option 5, the design RFCs (skills #1848, pre-tool hook #2117/#2654/#2557, memory summary #901/#694, async #1342). Watch #3135, #2686, #2687, #3016, #2724 and #963.

## 2026-11-10T16:30:00+03:00 — Upstream contribution: option 3 review of PR #2724 is posted

**State.** Nothing in this repo's packages changed. The owner approved, and we posted a COMMENT review on [PR #2724](https://github.com/huggingface/smolagents/pull/2724#pullrequestreview-5843298514), the pluggable-executors PR for #2722. The review names the TypeScript port in one line. Daytona had already validated the PR, so the review raises only two points the thread had not covered:

- `FINAL_ANSWER_EXCEPTION_BASE = "Exception"` lets `except Exception` in model code swallow the final answer. Our shim writes the answer frame before it raises.
- Two lifecycle gaps: the factory's `TypeError` path drops the created executor without cleanup, and the `cleanup()` docstring implies `CodeAgent` cleans up after a failed `__init__`.

**Did.** Read the diff at 5d49484 and upstream `main` 96f33fa. Compared the final-answer path with `packages/exec-remote/src/shim-source.ts:255`.

**Verified.** The CPython script `repro_swallow.py` (session scratchpad) shows that a `BaseException` base reaches the executor and an `Exception` base is swallowed. `gh` shows the review as `COMMENTED` by ahmadmhmdsy.

**Unverified / open.** The PR branch was not run. Upstream `DockerExecutor.cleanup()` uses `container.stop()` with the default 10 s timeout, the same bug we fixed with `t: 0`. That stop has not been timed upstream, so it's a possible separate issue.

**Next.** Option 4, the multimodal tool-media RFC (#963, #1184, #3025, #3007). Keep watching #3135, #2686, #2687, #3016 and #2724.

**Blockers.** Maintainer responses.

**Artifacts.** `reports/upstream-comments-option3-draft.md` (local, untracked).

## 2026-11-10T15:00:00+03:00 — Upstream contribution: option 2 evidence and reviews are posted

**State.** Nothing in this repo's packages changed. The owner approved and we posted three upstream comments, each naming the TypeScript port in one line: a design-evidence comment on [#2686](https://github.com/huggingface/smolagents/issues/2686#issuecomment-6769479425), and COMMENT reviews on [PR #2687](https://github.com/huggingface/smolagents/pull/2687#pullrequestreview-5843178227) and [PR #3016](https://github.com/huggingface/smolagents/pull/3016#pullrequestreview-5843178635). #3130 / PR #3134 were skipped: the bug is already reproduced and claimed, and our port has no evidence to add.

**Did.** Reproduced #2686 and #3015 on upstream `main` 96f33fa. Found an unreported variant: in a two-call batch where one call is rejected, the valid call runs but the step keeps `tool_calls=None` and `observations=None`. The #2686 comment argues for failing closed, as decision `0027` does.

**Verified.** The repro scripts ran in `smolagents/.venv`. `gh` shows both reviews as `COMMENTED` by ahmadmhmdsy.

**Unverified / open.** The PR branches were not run (running external PR code was declined), so the review points come from reading the diffs. The batch variant has no upstream issue yet.

**Next.** Watch #3135, #2686, #2687 and #3016 for replies, then move on to option 3 (review of #2724 for #2722).

**Blockers.** Maintainer responses.

**Artifacts.** `reports/upstream-comments-option2-draft.md` (local, untracked).

## 2026-11-10T12:00:00+03:00 — Upstream contribution: the executor conformance proposal is posted

**State.** Nothing in this repo's packages changed. The owner wants to build a reputation with HF maintainers, with attention for smolagents-ts as a plus. The first upstream outward action is the proposal issue [huggingface/smolagents#3135](https://github.com/huggingface/smolagents/issues/3135), posted with the owner's approval. It is open, has no labels, and is waiting for `status:accepted`.

**Did.** Surveyed upstream's open issues and PRs, plus its CONTRIBUTING.md (issue first, one open PR, AI disclosure). Ranked five options: the conformance tests, which are this issue; evidence comments on #2686/#2687 and #3015/#3130; a review of #2724; a multimodal RFC; and design RFCs. Created `smolagents/.venv` (Python 3.12.9, upstream editable). The global Python 3.13 + smolagents 1.14.0 recorder is untouched. Wrote a CPython-vs-LocalPythonExecutor prototype test.

**Verified.** On upstream `main` 96f33fa the prototype gives 6 passed and 24 strict xfails, and each divergence was checked by hand. It passes `ruff check` and `ruff format` under upstream's settings. Upstream's own `test_local_python_executor.py` gives 5 failures in this venv, all from the environment: scipy and sklearn are missing, the pandas message changed, and `os.system` behaves differently on Windows.

**Unverified / open.** Whether maintainers accept the issue. The auto-compact hook added `.claude/handoffs/` to `smolagents/.gitignore`, and that line must stay out of any upstream PR.

**Next.** Wait for `status:accepted` on #3135, then open the test-only PR from `reports/test_executor_conformance.py`. Every further upstream post needs the owner's approval.

**Blockers.** Upstream maintainers' response.

**Artifacts.** `reports/upstream-issue-draft-executor-conformance.md` (local, untracked), `reports/test_executor_conformance.py` (local, untracked).

## 2026-11-09T23:20:00+03:00 — Fallback, local runtimes and retrieval are on main, unpublished

**State.** `main` is at `390544e`, 24 commits ahead of `origin/main`, unpushed; so are `release/0.1.0` and `release/0.2-multimodal`. Nothing is published: the owner publishes later by `docs/10-runbooks/release-guide.md`. Every follow-up in decision `0038` is done.

**Did.** `T-71` `FallbackModel` (`a0659b8`). `T-72` local runtime presets and `pnpm local:smoke` (`c377590`). `T-55` the new package `@smolagents-ts/retrieval`, outside the fixed group (`390544e`, plan `docs/plans/2026-11-09-retrieval-plan.md`). Added `rules/components/retrieval.md` under the owner's "proceed with them", since a component needs its rule file; `rules/` is approval-only, so the owner should review it. Retrieval left the `docs/01-project.md` non-goals.

**Verified.** `pnpm vitest run --project retrieval`: 4 files, 31 passed. `pnpm gate`: exit 0. `validate_context.py` and `rotate.py --check`: exit 0.

**Unverified / open.** No live run of `openAICompatibleEmbedder` or of a local runtime preset; none runs on this host.

**Next.** The owner reviews the retrieval rule file, then pushes `main` and the two release branches.

**Blockers.** Pushing and publishing wait on the owner.

**Artifacts.** `packages/retrieval/AGENTS.md`, `rules/components/retrieval.md`, `docs/tasks/archive-2026.md`.

## 2026-11-01T01:10:00+03:00 — Multimodal is built on its branch, and a live run found an old bug

**State.** All seven `T-56` phases are committed on `release/0.2-multimodal`, unpushed and unmerged. `main` is unchanged at `90e9b72`. `T-56` stays `in_progress` until the merge.

**Did.** Phase 7: the README and models README sections, the capability table, `examples/vision`, the changeset. Fixed a defect that predates `T-56`: a `ToolCallingAgent` with no `outputSchema` never offered `final_answer` on the request, so a real provider could not finish a run.

**Verified.** `pnpm gate`, `validate_context.py`, `selftest.py` and `rotate.py --check`. Live `examples/vision` on `gemini-2.5-flash`: the image reached the model, which called `final_answer` on step one and answered "Red".

**Unverified / open.** OpenAI-compatible and Anthropic media have not run live, no key on this host. OpenAI chat completions' `image_url` shape and `mp3` audio are not confirmed by a provider page. `withAttachments` has not run against a live provider. The plan's open question on a live image call as a release requirement is the owner's.

**Next.** The owner reviews the branch and decides its merge against `T-14`.

**Blockers.** The merge on the owner; `T-14` on npm credentials and timing; `T-24`, `T-52`, `T-54`, `T-70` on the owner.

**Artifacts.** `docs/plans/2026-10-31-multimodal-input-plan.md`, `examples/vision/index.mjs`, `packages/core/src/agent/multi-step-agent.ts`.

## 2026-10-31T23:58:00+03:00 — The multimodal plan is written, the build waits for the owner

**State.** `T-56`'s execution plan exists in draft and is uncommitted. No multimodal code exists. `main` stays the unpublished 0.1.0 at `81d0598`.

**Did.** Wrote the plan: seven phases on `release/0.2-multimodal`, so `main` stays publishable until `T-14`; memory holds only `MediaRef`s, resolved in one awaited step before the model call; strings stay strings; tool media arrives as a `user` turn. It records that `0034` item 6 reads backward: the shim has to flatten text parts for a version-1 adapter, not wrap its strings.

**Verified.** `validate_context.py`, `selftest.py` and `rotate.py --check` at close. Code references in the plan were checked against the tree. No code ran.

**Unverified / open.** The allowlist and the caps are not yet checked against current provider docs; Phase 2 does that. The plan's Open questions are the owner's.

**Next.** The owner approves the plan and picks whether the build waits for `T-14`.

**Blockers.** `T-56`'s build on that approval; `T-14` on npm credentials and timing; `T-24`, `T-52`, `T-54`, `T-70` on the owner.

**Artifacts.** [`2026-10-31-multimodal-input-plan.md`](plans/2026-10-31-multimodal-input-plan.md), [`0034`](09-decisions/0034-multimodal-input-is-in-and-scheduled.md).

## 2026-10-31T23:40:00+03:00 — Docker runs live, the audit is down to three, the version stays 0.1.0

**State.** Supersedes the 12:52 entry: T-58 to T-66 are committed at `18d9c03`, CI green. T-67 to T-69 are done; only `T-14` and the owner's other rows remain before release, and the owner has put publishing off. Nothing is published.

**Did.** Ran the Docker backend against a real daemon, with `docker-live.test.ts` as an opt-in suite. That found a live bug the doubles could not: the stop waited out a 10 s grace period PID 1 ignores, so it now stops with `t: 0`. Pinned `python:3.12-slim` by digest. Bumped eslint, tsup, vite and jsdom. Recorded `0035`: the fixed group stays at six and no version moves; the review changeset is folded into the 0.1.0 changelogs.

**Verified.** `pnpm gate` exit 0, 176 files passed and 1 skipped, 1397 tests passed and 7 skipped. `SMOLAGENTS_LIVE_DOCKER=1` live suite 7 of 7, no container left. `node scripts/exec-remote-smoke.mjs docker` five checks ok, 916 ms. `pnpm audit --prod` clean.

**Unverified / open.** E2B never ran: no key on this host (`T-70`). The live run covers Docker 28.3.2 on cgroup v1; the v2 branch of the caps test has not executed. `pnpm audit` keeps 1 low and 2 moderate, all dev-only and accepted: esbuild through tsup 8 (tsup 9 needs Node ^22.18, above the 22.12 floor), minimatch through eslint, and glob through e2b. The plan's other Open questions stay with the owner.

**Next.** The owner picks when to run `T-14`; until then, `T-19` or `T-57`.

**Blockers.** `T-14` on npm credentials and the owner's timing; `T-24`, `T-52`, `T-54`, `T-70` on the owner.

**Artifacts.** [`docker-live.test.ts`](../packages/exec-remote/test/docker-live.test.ts), [`0035`](09-decisions/0035-the-fixed-group-stays-and-hardening-ships-in-0-1-0.md), [`exec-remote-live-backends.md`](10-runbooks/exec-remote-live-backends.md).

## 2026-10-31T12:52:00+03:00 — The review's findings are fixed in the tree, not committed

**State.** T-53 and T-58 to T-66 are done on `main` at `4ba765c` plus an uncommitted tree. Nothing is committed or pushed. CI stays red until the lockfile fix lands.

**Did.** Fixed the workflows and docs; closed the remote guest boundary, the dockerode shim and the kill path; made `visit_webpage` refuse private hosts on every hop; bounded the MCP transports and cut the stdio server's environment to a safe list; added CLI warnings and a same-origin guard on the Vite proxy. Added `.changeset/review-hardening.md`.

**Verified.** `pnpm gate` exit 0, 176 files and 1396 tests. `scripts/validate_context.py`, `selftest.py` and `rotate.py --check` ran at close.

**Unverified / open.** No live Docker or E2B run: doubles only, and the base image digest cannot be resolved offline. On Windows a guest that exits cleanly leaves its grandchild; forced dispose kills the tree. `visit_webpage` reads the URL, not DNS, so rebinding passes. T-53's premise was wrong: `--api-base` is honoured on the default type and sends `HF_TOKEN` there, so D-08's "silently ignored" no longer describes the code. The commit must keep the separate `scripts/` and `pnpm-lock.yaml` work this session did not write; earlier handoff lines 50 and 66 stand as written.

**Next.** Owner decides the plan's Open questions, then authorizes commit and push.

**Blockers.** Owner approval for commit and push.

**Artifacts.** `docs/reports/2026-10-31-full-project-review.md`, `docs/plans/2026-10-31-review-fixes-plan.md`.

## 2026-10-25T23:05:00+03:00 — T-48 lands: parity is re-adjudicated, planning is measured

**State.** The pre-release sequence is complete: `T-49`, `T-50`, `T-51`, `T-39` and `T-48` are done. Only `T-14`'s release gate remains; every other live row is post-release work.

**Did.** Re-recorded all six traces against upstream 1.14.0: the five existing traces are identical apart from `meta.recordedAt`, so the endings and planning changes moved no compared field, and no `differsOn` set changed. Added `planning-cadence`, the scenario S1.5 declined: planning at step 0, two actions, one scripted plan. The recorder and the replay now interleave a plan only where both sides' cadence asks for one, and both refuse a plan list the run never reaches. The scenario replays equal, step kinds and model-call roles included. Corrected the runbook's "two divergences ship" note to the one that remains (the max-steps terminal shape), taught it the `plans` field, and cited `0027` in the step-budget expectation.

**Verified.** `pnpm vitest run --project core`: 63 files and 681 tests, exit 0 (parity 7); every recording carries `upstreamVersion` 1.14.0 on Python 3.13.7; the validator and the full gate green.

**Unverified / open.** The plan text is a scripted reply, not a model's plan, so the scenario measures where planning sits and what it sends, never plan quality. The tool-calling family (`T-19`) still owns the schema's `agent` axis.

**Next.** The 0.1.0 release under `T-14`.

**Blockers.** `T-14` on npm credentials and the scope claim; `T-24`, `T-52`, `T-54` on the owner.

**Artifacts.** [`planning-cadence.json`](../scripts/parity/scenarios/planning-cadence.json), [`parity.test.ts`](../packages/core/test/parity.test.ts), [`record-parity-traces.md`](10-runbooks/record-parity-traces.md), [`0027`](09-decisions/0027-a-run-that-runs-out-of-room-throws.md).

## 2026-10-25T22:55:00+03:00 — T-39 lands: D-08's phase 0 ships

**State.** `D-08`'s phase 0 is done. `T-48` (parity re-adjudication) is the last live row before the `T-14` release; phase 1 stays parked behind `T-54`'s demand.

**Did.** README gained "Gateways and proxies": the two-line `OpenAICompatibleModel` recipe, the CLI form with `--api-base`, `--model-id` and `--api-key`, the browser CORS and localhost-only rules, and the pin-the-id rule. `docs/10-runbooks/gateway-through-openai-compatible.md` carries discovery through `GET /v1/models`, the model id as the determinism boundary, `AbortSignal` ownership, retry-is-the-caller's, verification and failure modes. `examples/gateway/` drives `generate`, `generateStream` and one `CodeAgent` through the adapter and prints `SKIPPED`, exit 0, without `OMNIROUTE_BASE_URL`. The fixture `openai-compatible-gateway.sse.txt` and four cases pin the keepalive drop, the `choices: []` usage chunk, the synthesized finish and the error-as-data raise without the key.

**Verified.** Models 17 files and 93 tests, example-gateway 3 tests, both exit 0; `pnpm typecheck`, lint, the validator (0/0) and the full gate green.

**Unverified / open.** No live gateway was contacted: the fixture is hand-shaped from the research note at `3.8.53`, the example's tests drive an injected fetch, and the runbook records "never executed" as its verification. An error stream replaces the body it interrupts, so that fourth frame is an inline body in the test rather than a fixture line.

**Next.** `T-48`: re-adjudicate parity against the five scenarios that declare `planningInterval: 0`.

**Blockers.** `T-14` on npm credentials; `T-24`, `T-52`, `T-54` on the owner.

**Artifacts.** [`gateway-through-openai-compatible.md`](10-runbooks/gateway-through-openai-compatible.md), [`openai-compatible-gateway.test.ts`](../packages/models/test/openai-compatible-gateway.test.ts), [`examples/gateway/index.mjs`](../examples/gateway/index.mjs), [`README.md`](../README.md).

## 2026-10-25T22:45:00+03:00 — T-51 lands: the snapshot carries the conversation

**State.** `D-06` is code. `T-39` (gateway docs, example, fixture) is the last implementation row before `T-48` and the `T-14` release.

**Did.** `MultiStepAgent` gained a `messages` getter over `AgentMemory.toChatMessages`, and the renderer now walks every task step, not the first, so a checkpointed memory reads as a multi-turn conversation. `AgentSessionSnapshot.messages` is additive and readonly; the session recomputes it from the agent at step boundaries only -- planning and observation completion, message completion, and every terminal transition -- guarded by a frozen event-type set, so a delta never touches it. `ChatSurfaceProps.messages` is optional and defaults to the snapshot; the vite example now renders its own run instead of a fixed `TRANSCRIPT`.

**Verified.** Core 63 files and 680 tests, react 12 and 58, react-ui 5 and 23, all exit 0; `pnpm typecheck`, the example's typecheck and suite, and the validator (0/0) clean. Four cases in the new `agent-session-messages.test.ts` pin the agent-equals-snapshot projection, the getter-read count across deltas, the in-flight step's absence, and a checkpointed second turn; react tests pin the default and the override, react-ui the styled default.

**Unverified / open.** The example's rendered conversation was checked by its typecheck, not by a browser run. The projection keeps its treatment of condensation (hidden steps still render); that is a follow-up for whichever task owns condensation in chat.

**Next.** `T-39`: the gateway phase-0 README subsection, runbook, example and hand-shaped fixture.

**Blockers.** `T-14` on npm credentials; `T-24`, `T-52`, `T-54` on the owner.

**Artifacts.** [`agent-session-messages.test.ts`](../packages/core/test/agent-session-messages.test.ts), [`agent-session.ts`](../packages/core/src/session/agent-session.ts), [`chat-surface.tsx`](../packages/react/src/chat-surface.tsx), [`0031`](09-decisions/0031-the-snapshot-carries-the-conversation.md).

## 2026-10-25T22:35:00+03:00 — T-50 lands: the planning lane is upstream-shaped

**State.** `D-02` is code. `T-51` (projection) and `T-39` (gateway docs) remain before `T-48` and the `T-14` release.

**Did.** The loop now plans before the first action and every interval after it. The first plan is one user turn from `PLANNING_INITIAL_TEMPLATE` carrying the task, the tool prompts and the managed agents; every later plan is a system prelude, the summary-mode history and a user postlude carrying the tools and the remaining steps. Both calls stop at `<end_plan>`, and the stored plan is the reply wrapped as upstream wraps it. `AgentMemory.toMessages` gained `summaryMode`: the system prompt and earlier plans render nothing, an action keeps its tool calls, error and observation and loses the model output, and the task and condensation summaries stay. A planning call carries its own stop sequence and no tool schemas, so `modelOptions` takes a per-turn override. The three templates and their drift test live in `prompts/templates.ts`.

**Verified.** `pnpm vitest run --project core`: 62 files and 676 tests, exit 0; `pnpm typecheck` and `pnpm lint` clean; validator 0 errors, 0 warnings. The new `planning.test.ts` pins the cadence, both input shapes, the wrapper, the stop sequence, the budget turn and the template variables; two summary-mode cases joined `memory.test.ts`.

**Unverified / open.** No recording covers planning — all five parity scenarios declare `planningInterval: 0` — so plan quality and provider-side stop-sequence behaviour are untested. Five test scripts re-ordered; `T-48` owns the parity re-adjudication.

**Next.** `T-51`: the conversation projection into the snapshot.

**Blockers.** `T-14` on npm credentials; `T-24`, `T-52`, `T-54` on the owner.

**Artifacts.** [`planning.test.ts`](../packages/core/test/planning.test.ts), [`templates.ts`](../packages/core/src/prompts/templates.ts), [`0028`](09-decisions/0028-planning-is-structurally-upstream-shaped.md).

## 2026-10-25T22:20:00+03:00 — T-49 lands: both ceilings throw

**State.** `D-01` is code. The pre-release set is `T-50`, `T-51` and `T-39`; `T-48` re-adjudicates parity after the first two. Nothing is published.

**Did.** `0027`'s ending contract is in. `AGENT_BUDGET_EXCEEDED` and `AgentBudgetExceededError` join the typed errors and carry the `LimitStopReason` in `info.reason`, with no usage snapshot; `.run()` gains the missing `run.limitReached` branch, so a budget stop throws instead of hitting the "ended without a terminal event" guard; `RunState` loses the dead `max_steps_reached`; a child stopped by its budget reports `stopReason: "budget"`; `AgentSession` maps the new code back to `limit_reached`. Design 6.5, 6.6 and 14.1 now say a ceiling throws, and the 14.1 row drops the `max_steps_error` result claim. The background-child result helper lost the branch that built a `max_steps` report from a state the type cannot hold.

**Verified.** `pnpm typecheck` and `pnpm lint` clean; `pnpm vitest run --project core` is 61 files and 669 tests, exit 0 (six new cases over four files); validator 0 errors, 0 warnings; the pinned export list is 122.

**Unverified / open.** `AgentSession`'s code-to-status mapping has no case of its own, so the `limit_reached` path is proven by the terminal-event test, not by a session test. `D-01`'s two sub-defaults were never put to the owner: the error carries the reason only, and the child reason is spelled `"budget"`.

**Next.** `T-50`: `D-02`'s planning lane per `0028`.

**Blockers.** `T-14` on npm credentials; `T-24`, `T-52`, `T-54` on the owner.

**Artifacts.** [`errors.ts`](../packages/core/src/errors.ts), [`run-result.ts`](../packages/core/src/agent/run-result.ts), [`0027`](09-decisions/0027-a-run-that-runs-out-of-room-throws.md), [`04-tasks.md`](04-tasks.md).

## 2026-10-25T22:05:00+03:00 — D-12 decided: the register closes with a residual-risk batch

**State.** All twelve decided; no code changed. `T-57` is the batch row, and the fork test inside it may land before 0.1.0.

**Did.** The owner confirmed the batch shape. Seven phase-report notes plus D-03's exclusion-list guard become one checklist row; the fork at an in-doubt intent gets its test before the release, because the combination is legal today, reachable, and no test has seen it. Two items moved to `T-56` when D-11 made version 2 real: the v1→v2 shim test and the Anthropic streamed-split fixture. The resumed-cost sentence goes in the README budget section until `T-52` decides where guides live; the claim-board fence and the child-store rule are documented rather than enforced; and the re-baseline is the next session's first item. The six not-on-the-board additions are accepted with destinations, including a v2 deprecation policy that `T-56` now owes.

**Verified.** Nothing was built; the rotation and validator are at zero. The register has twelve rows and all are closed.

**Unverified / open.** Sixteen validator findings stay baselined with a review date of 2026-11-20, and the re-baseline is the only thing that will look at them; the live Docker and E2B check waits on an account rather than a decision.

**Next.** The pre-release set: `T-49` (endings), `T-50` (planning) and `T-51` (projection), then `T-39`; `T-48` re-adjudicates parity after the first two, and `T-14` publishes under the `0030` gate.

**Blockers.** `T-14` on credentials; `T-24`, `T-52`, `T-54` on the owner.

**Artifacts.** [the plan](plans/2026-10-25-open-decisions-plan.md), [`04-tasks.md`](04-tasks.md), [the register](plans/2026-10-25-open-decisions-plan.md).

## 2026-10-25T21:40:00+03:00 — D-11 reopened: multimodal input is in, input-only, ahead of retrieval

**State.** Eleven of twelve decided; no code changed. The owner asked for models that see and hear, so `0018`'s park is lifted for input only; `0034` fixes the scope and `T-56` is the phase row.

**Did.** The owner approved the proposed shape: two input modalities, no output modalities, bytes never URLs, references never base64, both tool slices in one phase. [`0034`](09-decisions/0034-multimodal-input-is-in-and-scheduled.md) records it: an input message may carry text, image or audio parts while every model output stays a string; the adapter contract moves to version 2 with the existing shim keeping version-1 adapters working; capabilities gain an honest audio flag; a tool may attach media by reference so the executors keep exchanging strings; snapshots carry references behind a `MediaStore` seam shaped like `RunStore`. The phase runs after 0.1.0 as 0.2.0's headline, before retrieval; D-10's "first" claim and the order section are corrected, and `01-project.md` points at the new record.

**Verified.** Nothing was built; the rotation and validator pass, and the pre-release set is untouched.

**Unverified / open.** Token accounting for image turns is provider-reported with no local estimate; audio is absent on Anthropic; prompt injection inside an image is invisible to the guardrails; this is the largest surface since Phase 6 — core types, three adapters, the projection, `react-ui` and tool results.

**Next.** D-12: the residual-risk chores, to close the register.

**Blockers.** `T-14` on credentials; `T-24`, `T-52`, `T-54` on the owner.

**Artifacts.** [`0034`](09-decisions/0034-multimodal-input-is-in-and-scheduled.md), [the plan](plans/2026-10-25-open-decisions-plan.md), [`04-tasks.md`](04-tasks.md).

## 2026-10-25T21:10:00+03:00 — D-10 decided: retrieval is the first post-release capability

**State.** Ten of twelve decided; no code changed. D-10 schedules retrieval as its own phase after the release, with its plan written then.

**Did.** The owner chose A. `0026` already fixed the shape — a caller-supplied embedding, a store interface with one in-memory reference, and a retriever that inserts an ordinary transcript turn — so the row was scheduling, not design. The plan is written after 0.1.0 against a named consumer (a docs Q&A example), with three conditions pre-registered in `T-55`: a deterministic embedding so the gate needs no network, the retriever as a message appended before `run()` plus an `asTool()` adapter over the same implementation, and packaging tested against the refuse list (expected to be a new `packages/retrieval` and a facade entry, not pre-committed here).

**Verified.** Nothing was built; the rotation and the context validator pass, and the tree was green on `d55f008` before this commit.

**Unverified / open.** The chunking boundary, the embedding-adapter packaging, the store's dimension fingerprint, trace visibility for a message-only retriever, persistence and the no-cache cost are the plan's to settle; its tests will prove the seam, not retrieval quality, because this repository has no corpus.

**Next.** D-11: multimodal stays parked.

**Blockers.** `T-14` on credentials; `T-24`, `T-52` and `T-54` on the owner.

**Artifacts.** [the plan](plans/2026-10-25-open-decisions-plan.md), [`04-tasks.md`](04-tasks.md), [`0026`](09-decisions/0026-retrieval-is-in.md).

## 2026-10-25T20:52:00+03:00 — D-09 decided: keep the Python executor in-process, and correct the record

**State.** Nine of twelve decided; no code changed. No worker ships in 0.1.0; the parked row is pre-registered and the README now names the limit.

**Did.** The owner weighed my recommendation of a terminate-based worker against the portfolio and the gate, and chose to keep in-process and document it. The audit had found decision 0016's cost premise wrong: COOP/COEP belong to the shared-interrupt-buffer variant only, and the injectable-loader escape hatch is Node-only because `PyodideRuntime` has synchronous members. Decision [`0033`](09-decisions/0033-the-pyodide-interrupt-stays-deferred.md) corrects both, pre-registers the terminate shape (separate class, `cpuTimeLimitMs` reported, state lost on interrupt, `dispose()` reclaims 13.40 MiB, browser half a runbook claim) and sets the trigger to evidence the repository can see: a browser test runner, a user who cannot use the remote executors, or a recorded hang. [The package README](../packages/exec-pyodide/README.md) gained the limitation paragraph in the same commit; `T-24` is now the parked worker row.

**Verified.** The measurements were re-read, not re-taken: a 200 ms timer never fired during a 3.9 s guest run, a worker woken through a shared buffer took 519 ms, cold start is 1.94–2.35 s on Node and 2,912 ms in the measured browser, and the runtime is 13.40 MiB.

**Unverified / open.** No browser test runner exists, so any future worker claim is a runbook claim; the capability bag keeps reporting no CPU budget, which is correct today.

**Next.** D-10: when retrieval gets built (`0026`).

**Blockers.** `T-14` on credentials; `T-24`, `T-52` and `T-54` on the owner.

**Artifacts.** [`0033`](09-decisions/0033-the-pyodide-interrupt-stays-deferred.md), [the README](../packages/exec-pyodide/README.md), [the plan](plans/2026-10-25-open-decisions-plan.md).

## 2026-10-25T20:31:00+03:00 — D-08 decided: document the gateway, do not open the package

**State.** Eight of twelve decided; no code changed. The pre-release set stays D-01, D-02 and D-06; D-08 phase 0 is additive and gates nothing, and phase 1 is parked.

**Did.** The owner chose A. The gateway already works at the wire level — 5/5 wire checks and 4/4 stream irregularities absorbed with no source change — so the work is discoverability: a README subsection plus a runbook (recipe, exact CLI form, CORS, localhost-only, pinned model id, `GET /v1/models`, `AbortSignal` timeout, retry is the caller's), a `examples/gateway/` that prints SKIPPED without `OMNIROUTE_BASE_URL`, and a hand-shaped four-frame SSE fixture named by wire shape so LiteLLM and Portkey reuse it. Phase 1 needs its own record: `0019` leaves routing unscheduled, and last-response metadata is unsafe as instance state under concurrent sessions.

**Verified.** The research is offline evidence against a stand-in built from OmniRoute `3.8.53`'s own frames; no live gateway was contacted, so the docs say wire-compatible by construction, never "tested with OmniRoute".

**Unverified / open.** The example and fixture do not exist yet; `--api-base` is silently ignored without `--model-type OpenAIModel` (`T-53`); the site has no user-guide tree (`T-52`, owner).

**Next.** D-09: the Pyodide interrupt (`T-24`).

**Blockers.** None for the decision; `T-14` waits on credentials, `T-52` and `T-54` on the owner.

**Artifacts.** [`04-tasks.md`](04-tasks.md), [the plan](plans/2026-10-25-open-decisions-plan.md), [the research](../docs/research/2026-10-21-omniroute-gateway-support.md).

## 2026-10-25T20:04:00+03:00 — D-07 decided: the corpus grows a tool-calling family

**State.** Seven of twelve decisions settled; no code changed. The pre-release set stays D-01, D-02 and D-06; D-07 is the first post-release row.

**Did.** The owner chose B with two scenarios. Reading the code first corrected the row: a stub tool inside a CodeAgent scenario changes no compared field, because the step only ever records `python_interpreter` and the harness compares no prompt, code or observation text. Decision [`0032`](../09-decisions/0032-the-corpus-grows-a-tool-calling-family.md): the schema gains an `agent` axis defaulting to `code`, tool-calling turns gain `calls`, one shared `echo` stub is defined on both legs, and the family adds a success scenario and an unknown-tool failure scenario. The five existing recordings stay untouched; trace fields do not change; post-release, no public surface, no gate change.

**Verified.** Python 3.13.7 with upstream `1.14.0` is installed here, so the recordings are reproducible offline. Upstream marks an unknown-tool step errored and leaves its call list empty (`agents.py:1466`, `:597-599`); ours records the failed call and continues (`tool-calling-agent.ts:142-148`), so the failure scenario measures a known-possible divergence.

**Unverified / open.** The two traces themselves, whether the success scenario compares equal, and the failure scenario's exact `differsOn`.

**Next.** D-08: OmniRoute intake (`T-39`).

**Blockers.** None for the decision; `T-14` needs registry credentials and the scope claim.

**Artifacts.** [`0032`](../09-decisions/0032-the-corpus-grows-a-tool-calling-family.md), [`parity.test.ts`](../packages/core/test/parity.test.ts), [`record.py`](../scripts/parity/record.py), [`04-tasks.md`](04-tasks.md).

## 2026-10-25T19:52:00+03:00 — D-06 decided: the snapshot carries the conversation

**State.** Six of twelve decisions settled; no code changed, nothing published. The pre-release set is D-01, D-02 and D-06, with T-49 to T-51 on the board.

**Did.** The owner chose A+A1, pre-release. Reading the code shrank the question: `AgentMemory.toChatMessages()` already existed, documented as the React shell's chat view and tested, but nothing consumed it. Decision [`0031`](../09-decisions/0031-the-snapshot-carries-the-conversation.md): the snapshot gains `messages`, recomputed at step boundaries only; `MultiStepAgent` gains one accessor delegating to the memory renderer; `ChatSurfaceProps.messages` becomes optional and defaults to the snapshot; the example drops its constant. The conversation is lossy by design (no observations, no plans) and spans turns only for a checkpointed session.

**Verified.** `toChatMessages` is referenced only in `memory.ts`, its tests and the design. The loop adds to memory before the session's boundary events (`multi-step-agent.ts:1419-1420`, `:1249`), so boundary recomputation is not a step behind. `ChatSurface` already reads the snapshot context, and the public-surface pin lists runtime exports only, so no pinned name changes.

**Unverified / open.** The wiring itself: the in-flight step is absent, a delta must not move the list, and a checkpointed session must show earlier turns. D-07 to D-12 are undiscussed.

**Next.** D-07: a tool scenario in the parity corpus (T-19).

**Blockers.** None for the decision; T-14 waits on credentials and the scope claim.

**Artifacts.** [`0031`](../09-decisions/0031-the-snapshot-carries-the-conversation.md), [`memory.ts:167`](../packages/core/src/memory/memory.ts), [`04-tasks.md`](04-tasks.md).

## 2026-10-25T19:31:00+03:00 — D-05 decided: the 0.1.0 gate is stated

**State.** Five of the twelve decisions are settled; no code changed and nothing is published. `T-14` stays blocked on the two external inputs.

**Did.** The owner approved the gate and the sequencing. Decision [`0030`](../09-decisions/0030-the-0-1-0-gate.md): 0.1.0 ships the six-phase program plus `D-01` and `D-02` (and `D-06` if decided pre-release); it publishes only when the two behaviour decisions are implemented, the gate and CI are green on the release revision, the `@smolagents-ts` scope is owned, a publish token with 2FA bypass is in place, and the release note exists. The discussion's four flagged items are now in the runbook: the stale step-3 expectation is corrected against the observed output, `EOTP` and partial-publish recovery are rows in the failure table, step 11 creates the release note from the facade tag, and the scope claim is a checklist step with commands.

**Verified.** Checked today rather than trusted: all eleven manifests read `0.1.0`; no changesets are pending; `npm view` answers `E404` for both names, so both are still unclaimed; `npm whoami` answers `ENEEDAUTH`, so no credential exists here; and the runbook had never been executed.

**Unverified / open.** The publish itself; the token class the owner's account will use; whether `gh` is authenticated on the release machine (the runbook notes the web UI as the fallback).

**Next.** D-06: whether the transcript `ChatSurface` renders is a pre-release row.

**Blockers.** None for the decision; `T-14` waits on credentials and the scope claim.

**Artifacts.** [`0030`](../09-decisions/0030-the-0-1-0-gate.md), [`publish-0.1.0.md`](10-runbooks/publish-0.1.0.md), [`2026-10-25-open-decisions-plan.md`](plans/2026-10-25-open-decisions-plan.md), [`04-tasks.md`](04-tasks.md).

## 2026-10-25T19:12:00+03:00 — D-04 decided: the parity corpus stays on the 1.14.0 release

**State.** Four of the twelve decisions are settled; no code changed. `T-21` is closed.

**Did.** The owner chose to keep the corpus on the observed release instead of re-recording it against the design's dev commit. Decision [`0029`](../09-decisions/0029-the-parity-corpus-stays-on-the-release.md): the design's pin names what the design read (`main` at `96f33fa`, `v1.27.0.dev0`, 2026-10-06), each recording names what the corpus observed (`1.14.0` on Python 3.13.7), neither is a support range. [`docs/01-project.md`](01-project.md) now states that split and that no upstream API-compatibility range is claimed; the recording runbook gained the re-record rule — a deliberate comparison with a purpose, moving the suite constant, the runbook and the recordings in one change.

**Verified.** Every recording already stamps `meta.upstreamVersion`, the suite asserts it against `PINNED_UPSTREAM_VERSION` (`parity.test.ts:28`, `:244`), and the runbook pins the install command, so the corpus cannot silently compare across releases.

**Unverified / open.** Re-recording against `1.27.0.dev0` was not attempted: it needs a git-commit install and the recorder's imports are unproven there. That is a future comparison, not a correction.

**Next.** D-05: the 0.1.0 gate.

**Blockers.** None.

**Artifacts.** [`2026-10-25-open-decisions-plan.md`](plans/2026-10-25-open-decisions-plan.md), [`0029`](../09-decisions/0029-the-parity-corpus-stays-on-the-release.md), [`01-project.md`](01-project.md), [`record-parity-traces.md`](10-runbooks/record-parity-traces.md).

## 2026-10-25T18:56:00+03:00 — D-03 decided: the supply-chain posture is confirmed

**State.** Three of the twelve decisions are settled; no code changed. `T-25` is closed.

**Did.** The owner confirmed decision [`0017`](../09-decisions/0017-release-age-quarantine.md) unchanged: the release-age quarantine and the three exact-version e2b exclusions stay. The confirmation adds two things the record lacked: the exemptions apply to this development tree only and ship with no package, and every exclusion is temporary — delete it at the next vendor-peer bump unless a frozen-lockfile install still needs it. Both are written in [`pnpm-workspace.yaml`](../pnpm-workspace.yaml) where the list is maintained.

**Verified.** The settings are unchanged since 0017 and CI installs with `--frozen-lockfile` (`ci.yml:30`, `ci.yml:66`), so neither the list nor the resolution can drift in CI. The one open weakness — a local install may append a fourth entry to the tracked list — is recorded for the D-12 hardening batch.

**Unverified / open.** Nothing implemented; the exclusion-list guard is deferred.

**Next.** D-04: which upstream the parity recordings track.

**Blockers.** None.

**Artifacts.** [`2026-10-25-open-decisions-plan.md`](plans/2026-10-25-open-decisions-plan.md), [`pnpm-workspace.yaml`](../pnpm-workspace.yaml), [`04-tasks.md`](04-tasks.md).

## 2026-10-25T18:45:00+03:00 — D-02 decided: the whole planning lane, structurally

**State.** Phase 6 stays closed at `d7e1677`; two of the plan's twelve decisions are settled and no code changed.

**Did.** The owner overrode the lead's cadence-only recommendation on the scale argument: planning exists for long runs, and only upstream's summary-mode update input stops the planning call growing with the transcript. Recorded in [`0028`](../09-decisions/0028-planning-is-structurally-upstream-shaped.md): plan at step 0 and every interval, an initial-plan template with task, tools and managed agents, update plans from a system prelude, summary-mode memory and a remaining-steps postlude, the `<end_plan>` stop sequence and the plan wrapper. The three templates are re-authored, so wording parity is not claimed.

**Verified.** The upstream source was read at `E:\python_projects\smolagents` (`agents.py:639-760`, `memory.py:92-206`, `prompts/code_agent.yaml:175-270`), and the port's seams were checked: `streamCompletion` already has a planning kind, `GenerateOptions.stopSequences` exists, and `AgentMemory.toMessages` is the one projection to extend.

**Unverified / open.** Nothing implemented; the lane's tests are the regression net because no parity recording enables planning.

**Next.** D-03 and D-04, the two record-only decisions, then the release gate.

**Blockers.** None.

**Artifacts.** [`2026-10-25-open-decisions-plan.md`](plans/2026-10-25-open-decisions-plan.md), [`0028`](../09-decisions/0028-planning-is-structurally-upstream-shaped.md).

## 2026-10-25T18:30:00+03:00 — D-01 decided: the run ending is a typed error

**State.** Phase 6 stays closed at `d7e1677`; the open-decisions plan is the working agenda and its first row is settled. No code changed.

**Did.** The owner answered D-01 with option A, recorded in [`0027`](../09-decisions/0027-a-run-that-runs-out-of-room-throws.md): `.run()` throws for every non-success ending, `AgentBudgetExceededError` (`AGENT_BUDGET_EXCEEDED`) joins the step error and carries the stop reason, `RunState` loses the unreachable `max_steps_reached`, `.stream()` stays the partial channel, and chapter 14.1 is corrected at implementation. A child budget stop gains its own `budget` stop reason.

**Verified.** The premises were checked against the code before the record: `.run()` has no branch for `run.limitReached`, `RunState` is built only from `success` and `waiting`, and the child mapping only recognises the step error.

**Unverified / open.** Nothing is implemented yet; the record's follow-ups wait for the register to settle.

**Next.** D-02, the planning cadence.

**Blockers.** None.

**Artifacts.** [`2026-10-25-open-decisions-plan.md`](plans/2026-10-25-open-decisions-plan.md), [`0027`](../09-decisions/0027-a-run-that-runs-out-of-room-throws.md).

## 2026-10-25T18:15:00+03:00 — open decisions plan filed; the first decision is under discussion

**State.** Phase 6 is closed at `d7e1677`; tree clean, `main` equals `origin/main`, CI green. The remaining work is collected in one decision plan, no decision is taken yet, and no code changed.

**Did.** Filed `docs/plans/2026-10-25-open-decisions-plan.md`: eleven board rows, the stale pair, twelve decisions with options and a recommendation each, the additions the board lacks, and a live register. Writing it exposed that a budget stop reaches `.run()` through the generic fallback, so a normal ending is reported as a missing terminal event; that folded into D-01.

**Verified.** The plan's claims were checked against `d7e1677` — the loop's endings, the dead `RunState` value, the stale rows' tests. No command was needed for a document.

**Unverified / open.** All twelve decisions. Implementation starts only when the register is settled.

**Next.** Owner decides D-01 (the `.run()` ending contract); then D-02 to D-05 before the release.

**Blockers.** D-05 waits on npm credentials; the rest wait on the owner.

**Artifacts.** [`2026-10-25-open-decisions-plan.md`](plans/2026-10-25-open-decisions-plan.md).

## 2026-10-25T09:50:00+03:00 — Phase 6 closed, and with it the program

**State.** Phases 0–6 are closed. `T-47` and `T-40` are done; nothing is pushed. Publication still waits on `T-14`.

**Did.** `packages/models/test/phase-6-exit.test.ts` proves the three clauses: a shimmed pre-numbering model finishes a run, a cache hint set through agent options reaches the Anthropic body, and the barrel's adapters are exactly the conformance list. The list moved to a shared test module. Report, parent plan, tasks and the execution plan closed in one commit.

**Verified.** Exit file 3 passed; core 61/662, models 16/89, whole repository 171/1317; validator 0 errors and 0 warnings; `pnpm gate` exit 0.

**Unverified / open.** No v2 exists, so the shim's translation path is unproven by construction. 6.2 reopens only when a caller asks under 0018. Retrieval has a decision and no date.

**Next.** `T-14` when the owner supplies credentials; otherwise the pending rows in the task file.

**Blockers.** None.

**Artifacts.** [`2026-10-25-phase-6-report.md`](reports/2026-10-25-phase-6-report.md).

## 2026-10-25T09:30:00+03:00 — Phase 6.3 landed: provider options have a typed home

**State.** Phase 6 is open as `T-47`; 6.3 is done and the exit criterion is next. 6.2 stays deferred under 0018 and 6.4 stays answered by 0026. Nothing pushed.

**Did.** `GenerateOptions.providerOptions` is an opaque record; `AgentOptions.modelOptions` pins options for every turn and is spread beneath the loop's signal and advertised tools. The three wire adapters export typed interfaces with `extraBody`, Anthropic adds up to three cache breakpoints with a `5m`/`1h` lifetime, OpenAI names its prompt-cache key and retention, Gemini names `cachedContent`. Widened request parameters keep `Model` assignability.

**Verified.** Both case files were watched red: the core file on the absent option, the adapter file on the missing fields. `pnpm typecheck` clean; core 61 files / 662 tests (two cases), models 15 / 86 (six cases).

**Unverified / open.** No provider was reached; bodies come from recorded fixtures. The breakpoint cap is three, under Anthropic's four, because three are what a fixture can prove. The back-compat claim is one test: no options yields the same body shape as before.

**Next.** Write the exit file, the report, close the phase.

**Blockers.** None.

**Artifacts.** `packages/models/test/provider-options.test.ts`; `packages/core/test/model-options.test.ts`.

## 2026-10-25T09:10:00+03:00 — Phase 6.1 landed: the adapter contract is numbered

**State.** Phase 6 is open as `T-47`; 6.1 is done and 6.3 is next. Phases 0–5 stay closed and nothing has been pushed.

**Did.** `packages/core/src/model.ts` exports `MODEL_ADAPTER_VERSION` (1), `ModelAdapterV1` and `upgradeModelAdapter`; the shim returns a declared adapter by identity and otherwise supplies the version while forwarding `generate` and `generateStream`. `OpenAICompatibleModel`, `AnthropicModel`, `GeminiModel` and `CustomModel` declare the version; `HuggingFaceModel` inherits it. `packages/models/test/adapter-conformance.test.ts` drives all five adapters over their recorded fixtures with one request-bound fetch, plus a bare model through the shim. Three core cases and two pins.

**Verified.** `model-adapter.test.ts` was watched red (the export was not a function); the conformance file was red for the four wire adapters and green after the declarations, with the Gemini case red once more until the stream URL picked the SSE fixture. Core suite 60 files / 660 tests, models 14 / 80, pins 121, `pnpm typecheck` exit 0.

**Unverified / open.** No second contract version exists, so the shim is proven on a pre-numbering model, not on a v1-to-v2 translation; that path is owed by whichever change bumps the number. The conformance file is a list, and the exit test will import it.

**Next.** Land 6.3: the opaque `providerOptions` field, `AgentOptions.modelOptions`, and the three typed adapter interfaces with their cache markers.

**Blockers.** None.

**Artifacts.** `packages/core/src/model.ts`; `packages/models/test/adapter-conformance.test.ts`.

## 2026-10-25T08:20:00+03:00 — Phase 6 opened: adapter numbering and typed provider options

**State.** Phase 6 is open as `T-47`; items 6.1 and 6.3 are scheduled, 6.2 is deferred and 6.4 is answered. Phases 0–5 stay closed and nothing has been pushed.

**Did.** Asked the owner the two questions the parent plan had left to them and recorded the answers in `docs/plans/2026-10-25-phase-6-execution-plan.md`: 6.1 executes because opening the phase is what puts the adapter-interface change on the roadmap (the contract is numbered without inventing a break), and 6.2 waits under decision 0018 because no caller has asked. Wrote [decision 0026](docs/09-decisions/0026-retrieval-is-in.md): retrieval is in, as an opt-in seam for a later phase with no core hook and no scheduled code, so 6.4 closes on the record. The plan pre-registers twelve cases across three new files: core `model-adapter.test.ts` and `model-options.test.ts`, models `adapter-conformance.test.ts` and `provider-options.test.ts`, plus the phase-exit file. Updated the parent plan (status, Phase 6 note, `MD-10` checkbox, task table) and opened the task row.

**Verified.** The parent plan, the decision index, the live task table and the plan agree on the same scope; `rotate --check` is clean; no source file changed yet.

**Unverified / open.** 6.1 and 6.3 have no code: their red tests have not been written. 6.2 remains a deferred row rather than a decision.

**Next.** Land 6.1: the version marker, `ModelAdapterV1`, `upgradeModelAdapter`, the adapter declarations and the conformance suite; then 6.3.

**Blockers.** None.

**Artifacts.** `docs/plans/2026-10-25-phase-6-execution-plan.md`; `docs/09-decisions/0026-retrieval-is-in.md`.

## 2026-10-25T07:10:00+03:00 — Phase 5 closed: observation and cost done

**State.** Phases 0–5 are closed; Phase 6 is reserved and waits on the owner. `T-46` closed with
its report; nothing pushed.

**Did.** Wrote the exit criterion as `packages/core/test/phase-5-exit.test.ts` (59th core file,
three clauses): the same run posts nothing with no exporter and one span tree with one, a priced
turn crossing `maxCostUsd` emits `run.limitReached` with `limitCostUsd` while the model records
one call, and an unknown price completes with no `cost` and `costBasis: "unknown"`. Wrote
`docs/reports/2026-10-25-phase-5-report.md`; marked the phase plan complete, the parent plan's
`T-46` row done and its status at Phases 0–5; updated `T-40`'s gate text and moved the `T-46` row
verbatim to `docs/tasks/archive-2026.md`; refreshed the core count.

**Verified.** The exit file passes 3 of 3; whole repo 166 files / 1295 tests (core 59/655, models
13/74); pins core 119; validator 0/0; gate exit 0 at `56d2fb8`; the close commit is docs-only.

**Unverified / open.** No live collector or bill: the exporter is proven against its mapping, and
the three price rows are list prices read on 2026-10-25 that rot. A cap checks between steps, so
the crossing turn is paid for. A resumed run without a handle starts cost at zero. Streamed
Anthropic cache tokens are mapped but have no fixture.

**Next.** Phase 6 waits for the owner to open it; `T-47` is reserved.

**Blockers.** None.

**Artifacts.** `docs/reports/2026-10-25-phase-5-report.md`,
`docs/plans/2026-10-25-phase-5-execution-plan.md`,
`packages/core/test/phase-5-exit.test.ts`.

## 2026-10-25T06:40:00+03:00 — Phase 5.2 landed: priced cost and its cap

**State.** 5.1 and 5.2 are landed; the phase close remains.

**Did.** `TokenUsage` keeps the provider's cache split (absent when unreported) and the three
HTTP adapters fill it from `prompt_tokens_details.cached_tokens`,
`cache_read_input_tokens`/`cache_creation_input_tokens` and `cachedContentTokenCount`;
Anthropic's input total adds its cache counts, as its wire reports them apart. New
`monitoring/pricing.ts`: dated sourced rows, longest-prefix lookup, integer micro-USD cost and a
six-decimal string; a missing rate falls back to the input rate, an unknown model is
`undefined`. The budget gains `maxCostMicroUsd`/`costMicroUsd`, `limitCostUsd` and
`spendCostBudget`; the loop prices each model turn so the cap lands before the next call, and
the result reports `cost` plus `costBasis`. An unknown price completes with no cost and
`"unknown"`, never zero.

**Verified.** `usage-cost-budget.test.ts` (58th core file, seven cases) red first, then the
three adapter cases red on the missing fields; core 58 files / 652 tests and models 13 / 74
exit 0; typecheck clean. Totals and the pin count (119) are in the plan.

**Unverified / open.** The streamed Anthropic cache split has no fixture, only the
`message_start` mapping; the shipped rows are list prices read on 2026-10-25 and rot; a cap
that a turn crosses still pays for that turn before stopping, so one response overshoots. The
phase close is not started.

**Next.** Write `packages/core/test/phase-5-exit.test.ts` and watch its three clauses fail red.

**Blockers.** None.

**Artifacts.** `docs/plans/2026-10-25-phase-5-execution-plan.md:230`,
`packages/core/src/monitoring/pricing.ts`, `packages/core/src/session/budget.ts`,
`packages/core/test/usage-cost-budget.test.ts`.

## 2026-10-25T06:10:00+03:00 — Phase 5.1 landed: the opt-in OTel exporter

**State.** Phase 5 is open as `T-46` and 5.1 is done; 5.2 is next. Phases 0–4 stay closed and nothing has been pushed.

**Did.** Opened the phase with `docs/plans/2026-10-25-phase-5-execution-plan.md`, pre-registering the tests for 5.1, 5.2 and the exit criterion, and committed it with the `T-46` row. Landed 5.1: `TraceBuilder` is the live fold over the event stream and `buildTrace` replays through it; the root span records the provider and every closed span its duration; `monitoring/otel.ts` maps a tree to an OTLP/HTTP JSON payload and posts it through an injected fetch only when `AgentOptions.exporter` is installed. A failing exporter logs a warning and never ends the run, and payload keys are dropped unless `includePayloads` is set.

**Verified.** `packages/core/test/otel-exporter.test.ts` was watched red first (the module did not exist). Core suite: 57 files, 639 tests; pins 110 → 113 (`TraceBuilder`, `toOtlpExport`, `createOtlpHttpExporter`); typecheck clean. The gate is the last thing before the 5.1 commit.

**Unverified / open.** No export has reached a real collector; the payload is checked against its own mapping only. 5.2 has not started.

**Next.** Land 5.2: the usage split, the dated price table, the decimal cost and the between-step cost cap.

**Blockers.** None.

**Artifacts.** `docs/plans/2026-10-25-phase-5-execution-plan.md`; `packages/core/src/monitoring/otel.ts`; `packages/core/src/monitoring/trace.ts`.

## 2026-10-25T05:20:00+03:00 — Phase 4 closed: protocol and tool breadth done

**State.** Phases 0–4 are closed; Phase 5 is not opened and waits on the owner. Nothing pushed.

**Did.** Wrote the parent plan's exit criterion as its two pre-registered files.
`packages/mcp/test/phase-4-exit.test.ts` (14th mcp file): an agent over adapted MCP tools with
`secret` hidden — absent from prompt and request specs, named in `tool.policy` — plus the adapted
`slow` tool called with a progress sink, which gets the notification while an abort ends the call.
`packages/exec-remote/test/phase-4-exit.test.ts` (13th exec-remote file): a `ProcessSandbox`
guest under a declared transfer calls `host_tool(seed + 1)`, the body runs once and answers 42;
a tool outside the transfer is not installed, so the step fails with `NameError`. Closed the
phase: report, plan complete, parent `T-45` row done, task row archived, scoped counts refreshed
(mcp 14/136, exec-remote 13/95).

**Verified.** Both exit files 4 passed; whole repo 163 files / 1268 tests (core 56/631, mcp 14/136,
tools 7/32, exec-remote 13/95, CLI 11/77, react 12/56); pins core 110, mcp 32, react 13,
exec-remote root 10; validator 0/0; gate exit 0 at `c9dfa90`.

**Unverified / open.** No live daemon or sandbox was touched; dockerode's exec path is proven only
through the seam's double. The mcp exit test's second case initially failed because the harness
closed the client first — a test bug, recorded in the report.

**Next.** Open Phase 5 (observation and cost) with its plan and `T-46`, or hand back to the owner.

**Blockers.** None.

**Artifacts.** `docs/reports/2026-10-24-phase-4-report.md`,
`packages/mcp/test/phase-4-exit.test.ts`,
`packages/exec-remote/test/phase-4-exit.test.ts`.

## 2026-10-25T04:58:00+03:00 — Phase 4.8 landed: the Docker exec transport

**State.** 4.1–4.8 are landed; the phase close remains (two exit tests, report, parent-plan
check, `T-45` closed).

**Did.** `docker.test.ts` was rewritten (9 tests) and watched red on the deny-all refusal, the
missing `endpoint` on the new seam and every exec assertion. The Docker backend now starts one
container from a plain `python:3.12-slim` image, opens one long-lived `docker exec` session
whose program is the prelude plus the step loop, and resolves `start` on the guest's `ready`
frame; steps and tool replies both cross that session's stdin, and an aborted step kills the
session, whose kill path stops the container. `ContainerRuntime` replaced `endpoint()` with
`execSession()`, `ContainerCreateRequest` carries `networkMode` instead of a published port,
and `deny-all` is enforced as `none` and reported in the capability instead of refused.
`jupyter.ts`, `rpc.ts` and their two tests plus `test/ws-server.ts` are deleted; the live docs
that described the kernel gateway are updated.

**Verified.** `pnpm vitest run --project exec-remote` → 12 files / 93 tests, exit 0; `pnpm -r
typecheck` and `pnpm lint` are clean; `python scripts/validate_context.py` → 0 errors, 0
warnings; the item gate is recorded in the plan.

**Unverified / open.** No live daemon was touched: the dockerode exec implementation (hijacked
stdio, kill-stops-container) is exercised only by the seam's double. The phase close is not
started.

**Next.** Write `packages/mcp/test/phase-4-exit.test.ts` and `packages/exec-remote/test/phase-4-exit.test.ts` and watch them fail red.

**Blockers.** None.

**Artifacts.** `docs/plans/2026-10-24-phase-4-execution-plan.md:222` and `:276`,
`packages/exec-remote/src/backends/docker.ts`, `packages/exec-remote/test/docker.test.ts`.

## 2026-10-25T04:38:00+03:00 — Phase 4.7 landed: E2B depth

**State.** 4.1–4.7 are landed; 4.8 and the phase close remain.

**Did.** `e2b-depth.test.ts` (8 tests, the 14th exec-remote file) was watched red on all eight
cases, then the E2B backend gained four additions, each defaulted to today's behaviour:
`metadata` reaches the vendor create call so an orphan is findable; `executionTimeoutMs`
(default 60 000) is a step's deadline when it names none, so neither the prelude install nor a
step borrows the sandbox lifetime again; `keepAliveMs` extends the lifetime before a step past
the interval, and a seam without `setTimeout` is refused at start with `UnsupportedOptionError`
after the created sandbox is killed; `contextId` may be declared on the backend or on a step
(the step wins) and reaches every `runCode`, while the process and Docker backends refuse it
typed because they own one namespace. `guestMetrics()` reports the seam's sample or
`undefined` and stays out of `SandboxCapabilities`.

**Verified.** `pnpm vitest run --project exec-remote` → 14 files / 105 tests, exit 0; the
package typecheck is clean; `python scripts/validate_context.py` → 0 errors, 0 warnings; the
item gate is recorded in the plan.

**Unverified / open.** The vendor path (`loadE2BClient`) passes metadata, contextId,
setTimeout and getMetrics through, but no test touches it: a double cannot prove the vendor
accepts them. 4.8 is not started.

**Next.** Rewrite `packages/exec-remote/test/docker.test.ts` on the exec transport and watch it
fail red.

**Blockers.** None.

**Artifacts.** `docs/plans/2026-10-24-phase-4-execution-plan.md:204` and `:280`,
`packages/exec-remote/src/backends/e2b.ts`, `packages/exec-remote/test/e2b-depth.test.ts`.

## 2026-10-25T04:24:00+03:00 — Phase 4.6 landed: declared transfers

**State.** 4.1–4.6 are landed; 4.7–4.8 and the phase close remain.

**Did.** `transfer.test.ts` (3 tests, the 13th exec-remote file) was watched red on variables
that never reached the guest, a transfer that did not narrow the installed set, and an
unrefused bad variable name; one case each was added to `shim.test.ts` and `e2b.test.ts`, and
one pin case for the new error. `SandboxTransfer { tools, variables }` is declared on
`RemoteExecutorOptions.transfer` and carried to the backend as `SandboxStartOptions.transfer`.
With one, the prelude installs exactly the declared tool specs and binds each variable through
the existing value wire (`globals()["seed"] = _decode(41)`) before step 0; without one, every
registry tool is installed and no variable is bound. E2B refuses a declared `transfer.tools`
with the new `UnsupportedOptionError` (backend, option, remedy) before it loads the client or
creates a sandbox. Two honest deviations: the executor reports the bad-name refusal as a failed
step named `SerializationError` because a `CodeExecutor` returns failures rather than throwing,
and the accepted name set is Python's ASCII subset.

**Verified.** `pnpm vitest run --project exec-remote` → 13 files / 97 tests, exit 0; the
package typecheck is clean; `python scripts/validate_context.py` → 0 errors, 0 warnings; the
item gate is recorded in the plan.

**Unverified / open.** No live daemon or hosted sandbox was touched; 4.7 and 4.8 are not
started. The declared transfer has no facade-level test yet.

**Next.** Write `packages/exec-remote/test/e2b-options.test.ts` and watch it fail red.

**Blockers.** None.

**Artifacts.** `docs/plans/2026-10-24-phase-4-execution-plan.md:280`,
`packages/exec-remote/src/sandbox.ts`, `packages/exec-remote/src/shim-source.ts`,
`packages/exec-remote/src/backends/e2b.ts`, `packages/exec-remote/test/transfer.test.ts`.

## 2026-10-25T04:10:00+03:00 — Phase 4.5 landed: generator and hosted tools

**State.** 4.1–4.5 are landed; 4.6–4.8 and the phase close remain.

**Did.** `tool-generator.test.ts` (9 tests, the 56th core file) was watched red on the missing
drain, the missing `action.progress` and the absent `ToolHostedError`, then 4.5 landed:
`ToolDefinition.execute` may return an async generator, and `tool()` drains it inside the same
`withToolTimeout` call — each yield goes to `ToolContext.onProgress` (validated by the new
`progressSchema`; an invalid yield is logged and dropped) and the return value is the result, so
a generator that never settles still times out. `ToolCallEvent` gained `progress`, mapped to
`action.progress`; the QuickJS and Pyodide bridges emit it, `ToolCallingAgent` replays collected
reports between `action.requested` and `action.result`, and `buildTrace` keeps
`progressCount` plus `lastProgress`. A tool may declare `kind: "hosted"` with
`hosted: { provider, spec }`: it is advertised with that payload in `ToolSpec`, excluded from the
executor registry, refused by the structured lookup with `ToolHostedError` (`AGENT_TOOL_HOSTED`,
naming the provider), and passed through by `withApproval`. `Tool` keeps a required `execute`
whose hosted form refuses, so no consumer narrows. core pins 109 → 110, 56 files / 631 tests.

**Verified.** `pnpm vitest run --project core` exits 0 (56 files, 631 tests); the core typecheck
passes; the 4.5 suite passes 9/9.

**Unverified / open.** 4.6–4.8 and the phase close are not implemented. Two honest deviations are
recorded in the plan's 4.5 entry (declaration-time hosted validation; the refusing hosted
`execute`).

**Next.** 4.6: write `packages/exec-remote/test/transfer.test.ts` and watch it fail.

**Blockers.** None.

**Artifacts.** `packages/core/src/tool/tool.ts`, `packages/core/src/errors.ts`,
`packages/core/src/events.ts`, `packages/core/src/agent/tool-calling-agent.ts`,
`packages/core/test/tool-generator.test.ts`.

## 2026-10-25T03:48:00+03:00 — Phase 4.4 landed: per-step tool policy as data

**State.** 4.1–4.4 are landed; 4.5–4.8 and the phase close remain.

**Did.** `tool-policy.test.ts` (13 tests, the 55th core file) was watched red on the missing
module, then 4.4 landed: `src/tool/policy.ts` holds the policy types, `mergeToolPolicy`
(intersecting allowed sets, unioning hidden by name, dropping a forced name the allowed set does
not admit, concatenating requirements deduped by tool), `applyToolPolicy` (hidden tools become
stubs that throw `ToolPolicyDeniedError` with the reason), `advertisedToolRegistry` and
`validateToolPolicy` (a forced or required unknown name is a `ToolDefinitionError` at
construction). `AgentOptions.toolPolicy` takes a policy or a per-step provider; the loop resolves
one view per step and the prompt, the request specs, the executor registry and the lookup all
read it. A forced tool must run in that step and a requirement in the run before an answer is
accepted; a refusal is a correction observation plus `tool.requirementUnmet`, the third ends the
run with `AgentGuardrailError`. `tool.policy` is announced once per changed view, and
`buildTrace` learns both events. One runtime name, `ToolPolicyDeniedError`; type-only policy
exports; core pins 109, 55 files / 620 tests.

**Verified.** `pnpm vitest run --project core` exits 0 (55 files, 620 tests); the core typecheck
passes; the 4.4 suite passes 13/13.

**Unverified / open.** 4.5–4.8 and the phase close are not implemented.

**Next.** 4.5: write `packages/core/test/tool-generator.test.ts` and watch it fail.

**Blockers.** None.

**Artifacts.** `packages/core/src/tool/policy.ts`, `packages/core/src/errors.ts`,
`packages/core/src/events.ts`, `packages/core/src/agent/multi-step-agent.ts`,
`packages/core/test/tool-policy.test.ts`.

## 2026-10-25T03:22:00+03:00 — Phase 4.3 landed: progress, cancellation and typed notifications

**State.** 4.1–4.3 are landed; 4.4–4.8 and the phase close remain.

**Did.** `notifications.test.ts` (5 tests, the 13th mcp file) was watched red on the missing
listener and progress plumbing, then 4.3 landed: a typed `MCPNotification` union with a mapper
in `src/notifications.ts`; `MCPClientOptions.onNotification` and `client.onNotification` with an
unsubscribe, where a throwing listener is logged and skipped; `request` grew a fifth
`MCPRequestOptions` argument (`signal`, `onProgress`, `progressToken`) while the positional
signal stays; progress routes only to the call that owns its token and still reaches every
listener; an abort sends `notifications/cancelled` with the request id before rejecting; the
adapter issues one token per call and adds `_meta.progressToken` only when
`ToolContext.onProgress` exists. Core's `ToolContext` gained that optional member — type-only,
so core's pins and counts are unchanged. mcp is 13 files / 134 tests, pins still 32.

**Verified.** `pnpm vitest run --project core --project mcp` exits 0 (67 files, 739 tests); the
mcp and core typechecks pass; validator 0/0.

**Unverified / open.** 4.4–4.8 and the phase close are not implemented.

**Next.** 4.4: write `packages/core/test/tool-policy.test.ts` and watch it fail.

**Blockers.** None.

**Artifacts.** `packages/mcp/src/notifications.ts`, `packages/mcp/src/client.ts`,
`packages/mcp/src/tool-adapter.ts`, `packages/mcp/test/notifications.test.ts`.

## 2026-10-25T03:12:00+03:00 — Phase 4.2 landed: resources, prompts and completions

**State.** 4.1 and 4.2 are landed; 4.3–4.8 and the phase close remain.

**Did.** `resources.test.ts` (7 tests, the 12th mcp file) was watched red on the missing methods,
then the five reads landed on `MCPClient`: `listResources`, `readResource`, `listPrompts`,
`getPrompt` and `complete`. Shapes and parsers are internal in `src/catalog.ts`; a malformed
answer raises `MCPProtocolError` naming the method. `server` resolves by the name `getTools()`
reports and an unknown name raises `MCPConnectionError`. Nothing is cached, and both listings use
the same bounded `paginate` helper 4.1 gave the tools listing. Read verbs take `{ server?,
signal? }`; listings add `{ cursor?, maxPages? }`. mcp is 12 files / 129 tests, pins still 32.

**Verified.** `pnpm vitest run --project mcp` exits 0 (12 files, 129 tests); the mcp typecheck
passes; validator 0/0; `pnpm gate` exits 0.

**Unverified / open.** 4.3–4.8 and the phase close are not implemented.

**Next.** 4.3: write `notifications.test.ts` and watch it fail.

**Blockers.** None.

**Artifacts.** `packages/mcp/src/catalog.ts`, `packages/mcp/src/client.ts`,
`packages/mcp/test/resources.test.ts`.

## 2026-10-25T02:58:00+03:00 — Phase 4.1 landed: MCP depth

**State.** 4.1 is landed; 4.2–4.8 and the phase close remain.

**Did.** `client-depth.test.ts` (8 tests, the 11th mcp file) was watched red on the missing
exports, then 4.1 landed: each connection reads the `initialize` capabilities and a gated verb is
refused before sending (`MCPCapabilityError`); every paginated read is bounded by
`maxListPages` (default 100, `MCPListLimitError`); a 404 that arrives with a session id clears
it, re-handshakes and retries once, and `MCPHttpStatusError` keeps `status` and `method`.
Gating lives in a private `requestFor`, not the public raw `request`; two existing doubles now
declare `capabilities: { tools: {} }`. mcp is 11 files / 122 tests, pins 29 → 32.

**Verified.** `pnpm vitest run --project mcp` exits 0 (11 files, 122 tests); the mcp typecheck
passes; validator 0/0; `pnpm gate` exits 0.

**Unverified / open.** 4.2–4.8 and the phase close are not implemented.

**Next.** 4.2: write the resources/prompts/completions test and watch it fail.

**Blockers.** None.

**Artifacts.** `packages/mcp/src/client.ts`, `packages/mcp/test/client-depth.test.ts`,
`docs/plans/2026-10-24-phase-4-execution-plan.md` (Changes).

## 2026-10-25T02:30:00+03:00 — Phase 4 opened: protocol and tool breadth

**State.** Phase 4 is open and nothing in it has landed yet. `T-45` is the row that carries it.

**Did.** Wrote `docs/plans/2026-10-24-phase-4-execution-plan.md`: eight items, each with the
acceptance tests registered before its code, a design, the public-surface accounting (mcp 29 → 32,
core 108 → 110, exec-remote root 9 → 10) and a close plan. Opened `T-45` in `docs/04-tasks.md`,
moved the parent plan's row, and narrowed `T-40`'s gate cell to name the open phase.

**Verified.** Validator reads 0 errors / 0 warnings; rotation is clean; `pnpm gate` exits 0.

**Unverified / open.** No Phase 4 item is implemented. The pin counts above were measured from each
package's pinned list; the Phase 3 report's "core 115" does not match the 108-name list, so this
phase counts from the list itself.

**Next.** 4.1: write `packages/mcp/test/client-depth.test.ts` and watch it fail.

**Blockers.** None.

**Artifacts.** `docs/plans/2026-10-24-phase-4-execution-plan.md:1`; the `T-45` row in
`docs/04-tasks.md`.

## 2026-10-25T02:05:00+03:00 — Phase 3 closed: memory and streams

**State.** Phase 3 is complete; 3.1 and 3.2 are landed and the exit criterion runs as two cases.
`T-44` is done and the parent plan's row says so. Nothing pushed; Phase 4 is not opened.

**Did.** The exit test `phase-3-exit.test.ts` (54th core file) runs the parent plan's criterion
over a `FileRunStore`: a three-note session condenses, `buildTrace` carries a
`memory.condensed` span whose forgotten ids equal the event's, and the record keeps the step and
the event; a reader's kept cursor, followed through a second store over the same files after a
continuation, returns exactly the later events with the new cursor and no truncation. The report
`docs/reports/2026-10-24-phase-3-report.md` records the outcome, the evidence, the two parent rows
and the open items; the execution plan is marked complete with a close entry.

**Verified.** Core 54 files/605 tests, CLI 11/77, react 12/56; pins core 115, react 13. `pnpm
gate` exit 0; validator 0/0; rotate clean. Commits: 3.1 `4631f0c`, 3.2 `cc7e947`, close follows.

**Unverified / open.** Condensation thresholds are character estimates, not a tokenizer; the event
cap counts entries, not bytes; `useRunEvents` re-reads the retained tail per commit; a store that
never calls `watch` listeners leaves a live client stale until it remounts. Publishing still waits
on `T-14` credentials.

## 2026-10-25T01:40:00+03:00 — 3.2: the event log and the cursor

**State.** Phase 3 is open; 3.1 and 3.2 are landed, and the exit criterion is next. `T-44` stays
in progress. Nothing pushed.

**Did.** Every event now carries a `seq` assigned once by the loop's `emit`, starting at 1, and
the action pipeline yields payloads so `drainAction` is the only emitter. A run that resumes a
durable record reads it before `run.started`, so numbering continues the recorded tail; the
record gains an additive `events` field capped by `AgentOptions.maxRecordedEvents` (default
256). Terminal events are numbered before their terminal commit, so the stored tail ends with the
event a reconnecting reader needs, while a guardrail-refused answer drops its uncommitted events.
`readEvents(store, runId, fromSeq = 0)` returns the events after the cursor, the record's last
seq, and `truncated` when the cursor is older than the retained base. The react
`useRunEvents(store, runId, { fromSeq })` reads at the cursor, follows `store.watch`, and appends
only later events.

**Verified.** `event-log.test.ts` (53rd core file, four cases) green: seqs strictly increasing
from 1, a durable tail read from a second store, truncation at `maxRecordedEvents: 3`, and a
continuation with `reset: false` resuming from the first cursor. `use-run-events.test.ts` (12th
react file, four cases) green: the recorded tail and cursor, a reconnect delivering only later
events, a live run appended once each, and a truncated cursor. Core 53 files/603 tests, react
12/56; pins core 115, react 13; typecheck clean across the workspace (the CLI renderer's
hand-built events now fill `seq`).

**Unverified / open.** The cap counts entries, not bytes, so a chatty run keeps a shorter time
window than a quiet one. The react hook re-reads the retained tail on each commit rather than a
diff, so a chatty store costs one read per commit. `RunStore.watch` is advisory, so a store
that never notifies still leaves the initial read correct.

## 2026-10-25T01:15:00+03:00 — 3.1: condensation as a step and an event

**State.** Phase 3 is open; 3.1 is landed, 3.2 (the event-log cursor) is next. `T-44` stays
in progress. Nothing pushed.

**Did.** `CondensationStep` (kind `condensation`) carries the summary, the forgotten step ids and
the trigger. `AgentMemory` projects at read time: forgotten ids are dropped from the transcript
and each summary renders as an "Earlier steps, condensed:" user turn, so the stored steps stay
and a reload projects identically. `AgentOptions.condensation` is opt-in (`softLimit`,
`hardLimit`, `keepRecent` default 4, optional `summarize` and `estimate`); the loop checks at
each step boundary, forgets only action and planning steps beyond `keepRecent`, and never the
system prompt, the task or a message step. It emits `memory.condensed`, which `buildTrace` folds
into a `memory.condensed` span. A soft trigger whose summarizer throws defers; a hard trigger
falls back to "Condensed N earlier step(s)."

**Verified.** `condensation.test.ts` (52nd core file, six cases) green, including a reloaded
record projecting once per condensation and a trace carrying the forgotten ids. Core 52
files/598 tests; pins 114; lint clean. `pnpm gate` exit 0; validator 0/0; rotate clean.

**Unverified / open.** The thresholds are estimates over characters, not a provider tokenizer;
the soft and hard defaults are first values. A hard condensation while a summary already covers
the same steps cannot happen (forgotten ids are filtered), but repeated condensations each render
their own summary turn.

**Next.** 3.2: `seq` on every event, the additive `events` tail on the record, `readEvents` and
the react `useRunEvents`.

**Blockers.** None; the six owner-blocked rows are unchanged.

**Artifacts.** `packages/core/src/memory/steps.ts`; `packages/core/src/memory/memory.ts`;
`packages/core/test/condensation.test.ts`.

## 2026-10-25T00:45:00+03:00 — Phase 3 opened

**State.** The owner opened Phase 3 (memory and streams). The plan is written with both items'
acceptance tests pre-registered; no item has started. `T-44` is the live row. Nothing pushed.

**Did.** `docs/plans/2026-10-24-phase-3-execution-plan.md` cuts the phase into 3.1 (condensation
as a step and an event, with a read-time projection, soft and hard triggers, protected system
prompt, task, messages and a `keepRecent` window) and 3.2 (a resumable event-log cursor:
`seq` on every event, an additive `events` tail on the record, `readEvents` and a react
`useRunEvents`). The exit criterion runs as `phase-3-exit.test.ts` (54th core file). The
parent plan's row and `T-44` say the phase is in progress. Also committed at `5d51ef4`: the
owner's two general-memory entries, the registry count and the three OmniRoute research files
that were left uncommitted.

**Verified.** Plan committed; the working tree was clean before it. Nothing implemented yet, so
no gate claim belongs to this entry.

**Unverified / open.** The thresholds (soft 6000, hard 12000 estimated tokens, `keepRecent` 4)
are first values and may move when 3.1's fixture is measured; the plan says so rather than
pretending they are calibrated. 3.2's `maxRecordedEvents` default of 256 is likewise a first
value.

**Next.** 3.1: write `condensation.test.ts` first, watch it fail, then implement.

**Blockers.** None; the six owner-blocked rows are unchanged.

**Artifacts.** `docs/plans/2026-10-24-phase-3-execution-plan.md`.

## 2026-10-25T00:20:00+03:00 — Phase 2 closed

**State.** Phase 2 (delegation that survives its parent) is complete: 2.1–2.8 landed, the exit
criterion proven, the report written, `T-43` done. Nothing pushed; `main` is ahead of
`origin/main`.

**Did.** `phase-2-exit.test.ts` (51st core file, 6 cases) runs the parent plan's criterion: a
background child's typed result re-attaches through `resumeBackgroundChild` after the parent
ended; a running child sees a send at its next step and a parked child resumes for one; a wait on
an ended or unknown run reports `noProgress` and claims nothing; a transfer survives a reload
through a second `FileRunStore`; every grandchild event carries `["researcher","writer"]`; a
claim at a consumed revision is `TaskStaleRevisionError`. `docs/reports/2026-10-24-phase-2-report.md`
records the evidence, the eight commits, the parent-plan check and the open items. The execution
plan is marked complete with a close entry; `T-43` moved to the archive with evidence; the
parent plan's row and `T-40`'s gate text say Phase 2 is closed.

**Verified.** Core 51 files/591 tests; CLI 11/77; public surface 113 pins; the supervisor
example's project green and typechecked. `pnpm gate` exit 0; validator 0/0; rotate clean.

**Unverified / open.** The release still waits on `T-14` credentials. The supervisor's model is
scripted. The board's CAS races on the parent's fence across processes, so a lost commit is a
typed refusal, not a merge. A background child's agent must share the parent's store.

**Next.** No phase row is open; the next one starts when the owner opens it. Phase 3 in the parent
plan (context and compaction) is the next cut if the owner continues.

**Blockers.** None; the six owner-blocked rows are unchanged.

**Artifacts.** `packages/core/test/phase-2-exit.test.ts`;
`docs/reports/2026-10-24-phase-2-report.md`.

## 2026-10-24T23:55:00+03:00 — 2.8: a claim board, not a data blackboard

**State.** Phase 2's items 2.1–2.8 are all landed. What remains is the close: the exit criterion
as `phase-2-exit.test.ts`, the phase report, the parent-plan check and the T-43 row. Nothing
pushed.

**Did.** `session/claim-board.ts` keeps rows on the parent record under `board`. A row is
`{ id, title, owner?, status, blockers, writeScopes, revision, updatedAt }` and has no payload
field; write scopes are recorded as advisory and never enforced. Every mutation — create, claim,
update, complete, tombstone — loads the record, checks the row's revision against the caller's
expectation and commits at the parent's next fence. A stale revision is
`TaskStaleRevisionError`; a claim whose blockers are not all `done` is `TaskBlockedError`; a
tombstone stays in the list with status `deleted` and refuses every mutation with
`TaskDeletedError`. `listBoard` reads and writes nothing.

**Verified.** `claim-board.test.ts` (50th core file, 5 cases) green: the five mutations bump the
revision in order (0→4), a stale revision is refused with the row untouched, a blocked claim
waits for its blocker and then succeeds, a deleted row keeps its tombstone and refuses claim,
update and delete, and the row carries exactly the documented keys with scopes recorded. Core
50 files/585 tests (nine new pins); CLI 11/77. `pnpm gate` exit 0; validator 0/0; rotate clean.

**Unverified / open.** The board's CAS is per record generation: two processes mutating different
rows still race on the parent's fence, so a lost commit is a refusal rather than a merge.

**Next.** The Phase 2 close: `phase-2-exit.test.ts`, the phase report, the parent-plan check, the
T-43 row, a final gate and one commit.

**Blockers.** None; the owner-blocked rows were unchanged.

**Artifacts.** `packages/core/src/session/claim-board.ts`;
`packages/core/test/claim-board.test.ts`.

## 2026-10-24T23:30:00+03:00 — 2.5: the supervisor shape

**State.** Phase 2 is open; 2.1–2.7 are landed except 2.8 (claim board). Next is 2.8, then the
phase close. Nothing pushed.

**Did.** `examples/supervisor/` declares two managed agents with output schemas. The researcher's
answer validates; the auditor's omits the `confidence` field its schema requires. The schema sits
on the `ManagedAgent` entry, not on the child agent, so the mismatch lands in the report's
`schema` channel (`ChildSchemaError`, `issues: ["confidence: invalid_type"]`) instead of the
child's own guardrail. The sample calls both through `runManagedAgent` — the path the
model-facing tool uses — and routes on the reports: the researcher's value and the auditor's
failure produce the `hold` route and an answer stating both outcomes. It ships
`package.json`, `tsconfig.json` with a `typecheck` script, its own `vitest.config.ts` project,
a README and a test, and the examples index gained its row.

**Verified.** `pnpm vitest run --project example-supervisor` green; `pnpm --filter
example-supervisor run typecheck` clean; `pnpm --filter example-supervisor run start` prints
`route: hold` and both reports. `pnpm gate` exit 0; validator 0/0; rotate clean.

**Unverified / open.** The sample's model is scripted; it shows the report channel, not a live
model deciding where to route. 2.8 is the last item before the close.

**Next.** 2.8: the claim board with revision compare-and-set, blockers and tombstones.

**Blockers.** None; the owner-blocked rows were unchanged.

**Artifacts.** `examples/supervisor/src/index.ts`; `examples/supervisor/test/example.test.ts`.

## 2026-10-24T23:10:00+03:00 — 2.4: a child the parent can find again

**State.** Phase 2 is open; 2.1, 2.2, 2.3, 2.4, 2.6 and 2.7 are landed. Next is 2.5 (supervisor
example), then 2.8 (claim board), then the phase close. Nothing pushed.

**Did.** `agent/background-child.ts` starts a child that outlives the call. The parent record
gains a `children` row — `provisioning`, then `active`, then `completed`/`failed` carrying the
typed `ChildReport` — each write its own commit at the parent's next fence. The child runs under
its own id with `parentRunId` on its record, so the two records point at each other. The cap
(default 4) counts rows in `provisioning`/`active` and refuses the next start with
`ChildLimitError` before writing anything. `listChildren` reads rows and resumes nothing;
`resumeBackgroundChild` returns a stored report, adopts a child record behind a `provisioning`
row, fails a row that has no record, and resumes an unfinished child.

**Verified.** `background-child.test.ts` (49th core file, 5 cases) green: the parent commits
provisioning and then completed rows and the child record names `parentRunId`; a start over the
cap is `ChildLimitError` and writes nothing; listing twice is stable and commits nothing; cold
resume adopts a completed record and fails a recordless row; a child's typed failure report lands
on its row with a bounded message. Core 49 files/571 tests (four new pins); CLI 11/77.
`pnpm gate` exit 0; validator 0/0; rotate clean.

**Unverified / open.** The child's agent must be built with the same store; the helper cannot
check that. Rows are written by the parent's record, so a concurrent parent commit can lose a row
write to `StaleWriterError` — 2.5 keeps the supervisor idle while it starts children.

**Next.** 2.5: the supervisor example with two schema'd managed agents, one failing.

**Blockers.** None; the owner-blocked rows were unchanged.

**Artifacts.** `packages/core/src/agent/background-child.ts`;
`packages/core/test/background-child.test.ts`.

## 2026-10-24T22:50:00+03:00 — 2.2: a handover the record can name

**State.** Phase 2 is open; 2.1, 2.2, 2.3, 2.6 and 2.7 are landed. Next is 2.4 (bounded background
child), then 2.5 (supervisor example) and 2.8 (claim board). Nothing pushed.

**Did.** `agent/transfer.ts` declares a `TransferTarget { name, description, agent }` and builds
its `transfer_to_<name>` tool. The tool's name is derived from the declaration, so a target that
was not declared has no call the model can make; an invalid name, a blank description, a
duplicate name or a transfer to the agent itself throws `ToolDefinitionError` at construction.
Calling the tool returns a `TransferSignal { target, reason? }` instead of an answer. The loop
recognises the signal only among the transfer tools it built, commits the step boundary with
`transfer` on the record, and ends the run with the new terminal `run.transferred` event,
`RunResult.state === "success"` and `RunResult.transfer`. The target's run is the caller's to
start (2.5).

**Verified.** `transfer.test.ts` (48th core file, 5 cases) green: one named tool per
declaration, a call ending the run with the target on result and record and one terminal
`run.transferred` with no `run.completed`, invalid declarations throwing `ToolDefinitionError`,
an undeclared target staying an ordinary tool error, and a run without a transfer carrying no
`transfer` key. Core 48 files/562 tests (four new pins); CLI 11/77 with the renderer printing the
target. `pnpm gate` exit 0; validator 0/0; rotate clean.

**Unverified / open.** The target's run is not started by the transfer; a caller that forgets to
start it leaves a completed record naming a run that never happened. 2.5 must show the supervisor
starting it.

**Next.** 2.4: a bounded background child with its own row on the parent record.

**Blockers.** None; the owner-blocked rows were unchanged.

**Artifacts.** `packages/core/src/agent/transfer.ts`; `packages/core/test/transfer.test.ts`;
`packages/core/src/events.ts`; `packages/core/src/agent/run-result.ts`.

## 2026-10-24T22:35:00+03:00 — 2.7: a wait is an edge, not a poll

**State.** Phase 2 is open; the first slice (2.1, 2.3, 2.6, 2.7) is landed. Next is the second
slice: 2.2 (transfer), 2.4 (bounded background child), 2.5 (supervisor example), 2.8 (claim
board). Nothing pushed.

**Did.** `RunStore.watch(runId, listener)` is the contract's fourteenth mode: a commit or claim
that lands after registration hands the listener the record, the returned function
unsubscribes, and watching never writes. `MemoryRunStore` notifies synchronously; `FileRunStore`
notifies its own writes and reaches another process's through the optional
`RunFileSystem.watchFile`, which the CLI now binds to `fs.watchFile` with a 50 ms poll, so the
store's rename-into-place publish survives it. `session/wait.ts` exports `waitForRun`: the
baseline is the record read at call time, the wait resolves on the first notification whose
status, fence, step or updatedAt differs, times out and aborts without claiming, and answers
`noProgress` at once for an unknown or already terminal run.

**Verified.** `wait-for-run.test.ts` (47th core file, 5 cases) green: first edge, terminal
`noProgress` with no claim, timeout that releases its edge, abort with the generation unchanged,
and the contract mode run against both shipped stores. Core 47 files/553 tests (six of the new
cases are the contract mode on three stores); CLI 11 files/77 tests, including a file-watch case
over a real directory. `pnpm typecheck` clean; `pnpm gate` exit 0; validator 0/0; rotate clean.

**Unverified / open.** The second slice is not started. `watchFile` polls; a caller needing
sub-50 ms latency needs its own watcher.

**Next.** 2.2: a declared transfer target becomes a tool that ends the run with `run.transferred`
and a typed `TransferSignal`.

**Blockers.** None; the owner's blocked rows are unchanged.

**Artifacts.** `packages/core/src/session/wait.ts`; `packages/core/src/session/run-store.ts`;
`packages/core/src/session/file-run-store.ts`; `packages/cli/src/store.ts`.

## 2026-10-24T22:20:00+03:00 — 2.6: a send is an ordinary record entry, delivery a boundary

**State.** Phase 2 is open; 2.1, 2.3 and 2.6 are landed. Next is 2.7 (`waitForRun` and the
store's `watch` mode), then the second slice. Nothing pushed.

**Did.** `RunRecord.messages` keeps `RunMessage` entries and `sendRunMessage(store, runId, {from,
text})` appends one: it loads the record, refuses an unknown or ended run typed, commits at the
generation it read without taking a claim, and returns an `accepted` receipt — acceptance, not
processing. The loop joins messages another writer appended before every commit, so an effect's
commit cannot drop a send. At each step boundary it delivers the undelivered entries as an
ordinary `MessageStep`, stamps `deliveredAt` and `deliveredStep` in that same commit, and renders
the step as a user turn prefixed with its sender. A parked run accepts a send and delivers it on
the resumed step; a delivered entry is not delivered again.

**Verified.** `run-messages.test.ts` (46th core file, 10 cases) green, covering the receipt, a
running target's next step seeing the text (including the transcript), a parked run's resumed
step, no redelivery of a stamped entry, typed refusals, and the file-store round trip. Core 46
files/542 tests; `pnpm typecheck` clean; `pnpm gate` exit 0; validator 0/0; rotate clean.

**Unverified / open.** 2.7 and the second slice are not started. A send racing the loop's own
commit inside the same generation is resolved by the commit that lands last; the merge keeps the
common interleavings, not a distributed guarantee.

**Next.** 2.7: `RunStore.watch` as the fourteenth contract mode and `waitForRun`, which reads,
waits and never claims.

**Blockers.** None; the owner's blocked rows are unchanged.

**Artifacts.** `packages/core/src/session/messages.ts`; `packages/core/src/memory/steps.ts`;
`packages/core/test/run-messages.test.ts`.

## 2026-10-24T22:10:00+03:00 — 2.3: every event and record names its agent path

**State.** Phase 2 is open; 2.1 (typed child report) and 2.3 (agent path) are landed. Next is 2.6,
then 2.7, then the second slice. Nothing pushed.

**Did.** `AgentEvent` is the payload union intersected with an optional `agentPath`, and `emit`
writes the running context's path onto every event, so the runtime form always carries it. The
root run's path is empty; a managed child runs with its parent's path plus its own name, so a
second level reads `["researcher","writer"]`. `RunOptions.agentPath` seeds a run and
`RunRecord.agentPath` keeps it; both executor seams forward the path to every tool call's
`ToolContext`, which is how the managed-agent tool knows where to extend it. A caller-supplied
path is extended, never replaced.

**Verified.** `agent-path.test.ts` (45th core file, 5 cases) green: empty root path, one-level and
two-level child paths, the stored record path, and extension of a caller's path. Core 45
files/532 tests; `pnpm typecheck` clean across the workspace; `pnpm gate` exit 0; validator
0/0; rotate clean. Two exact event-shape assertions moved to `toMatchObject` because the event
contract grew a field.

**Unverified / open.** 2.6, 2.7, 2.2, 2.4, 2.5 and 2.8 are not started. A child's record is not
durable unless its own run names a run id; the path is on the record either way.

**Next.** 2.6: `sendRunMessage` writes an ordinary user-role message into a run's record and
returns a receipt; a running target sees it at its next step boundary, a parked one resumes.

**Blockers.** None; the owner's blocked rows are unchanged.

**Artifacts.** `packages/core/src/events.ts`; `packages/core/src/agent/multi-step-agent.ts`;
`packages/core/src/session/run-record.ts`; `packages/core/test/agent-path.test.ts`.

## 2026-10-24T21:45:00+03:00 — Phase 2 opened; 2.1 gives a child a typed report

**State.** Phase 2 (delegation that survives its parent) is open under
`docs/plans/2026-10-24-phase-2-execution-plan.md` and `T-43`. Item 2.1 is landed; 2.3, 2.6,
2.7, then 2.2, 2.4, 2.5 and 2.8 follow. Nothing pushed.

**Did.** The plan registers every item's acceptance test before code and records the design
each item lands. 2.1 added `child-report.ts`: `ChildReport<T>` carries a schema-validated
`value` or a `failure` channel, a `stopReason` (`success`/`failure`/`max_steps`/`waiting`),
and a diagnostic bounded to 300 characters with the task text and key-shaped tokens removed.
`ManagedAgent.outputSchema` is the declaration; `runManagedAgent` is the typed path; the
model-facing `managedAgent` tool keeps the Phase 1 report template.

**Verified.** The suite was red first (module missing), then 7 cases green; core 44 files/527
tests; `pnpm gate` exit 0; validator 0/0; rotate clean.

**Unverified / open.** 2.3, 2.6, 2.7 and the second slice (2.2, 2.4, 2.5, 2.8) are not
started. A schema failure reports issue paths and codes only, by design.

**Next.** 2.3: every event carries the agent path, enriched at emission, and the record keeps
the path its run ran under.

**Blockers.** None. `T-14`, `T-39`, `T-16`, `T-18` and `T-21` remain owner-blocked.

**Artifacts.** `docs/plans/2026-10-24-phase-2-execution-plan.md`;
`packages/core/src/agent/child-report.ts`; `packages/core/test/child-report.test.ts`.

## 2026-10-24T21:20:00+03:00 — Phase 1 closed: the durability spine holds across processes

**State.** Phase 1 (items 1.1–1.8) is complete and closed; `T-42` is done. Everything is
committed on `main`, nothing pushed. Phase 2 (delegation that survives its parent) is the next
phase in the parent plan and has not started.

**Did.** Added the exit criterion as `packages/cli/test/phase-1-close.test.ts` (park → competing
claim refused → claim → resume → `allowed-once`; crash after a journaled tool result repaired
without a second effect), wrote `docs/reports/2026-10-24-phase-1-report.md` with the manual
two-process run (process 1 exit 3, counter 0; process 2 exit 0, counter 1; record `completed`),
recorded the close in the execution plan and closed `T-42` in `04-tasks`.

**Verified.** The exit-criterion test was red first, then green; `pnpm gate` exit 0 on the close
tree; contract's thirteen modes still certify three stores; validator 0/0; `rotate.py --check`
clean. The manual run used built `dist` plus `MockModel`/`ScriptedExecutor`, no provider.

**Unverified / open.** A fork at a step whose journal holds an in-doubt `intent` would surface
`EffectOutcomeUnknownError`; untested. The parent plan's "agent fingerprint" is in the phase
deliverable but in none of its items, so it is not landed — a candidate follow-up. CLI approval is
a flag, not a prompt (deliberate).

**Next.** Begin Phase 2.1–2.7 (the first slice needs no new durable rows) under a fresh execution
plan with pre-registered acceptance tests.

**Blockers.** None for Phase 2. `T-14`, `T-39`, `T-16`, `T-18` and `T-21` remain owner-blocked.

**Artifacts.** `docs/reports/2026-10-24-phase-1-report.md`;
`docs/plans/2026-10-24-phase-1-execution-plan.md`;
`packages/cli/test/phase-1-close.test.ts`; `packages/core/src/session/run-store.ts`.

## 2026-10-24T20:55:00+03:00 — 1.8 landed: a run can branch without repeating effects

**State.** All eight Phase 1 items are in the tree; Phase 1 close is next (exit-criterion test,
phase report, task closure). Nothing pushed.

**Did.** `RunOptions.fork {fromRunId, atStep}`: a child run loads the parent record, copies the
memory before the step and the journal through it, and re-enters that step under the parent's
attempt id, so the recorded model reply and tool results replay instead of running. The record
names `parentRunId`/`parentStep`, keeps its own conversation, starts at generation 0 with no
pending request, owner or settlements, and reports its own `runId`. The CLI adds `--fork` plus
`--fork-step`, refuses either alone or with `--resume`, and reads a missing task from the parent;
the bin now also forwards `--conversation`, which 1.7 parsed but did not pass on.

**Verified.** `fork.test.ts` was red first. Core 43 files/519 tests, CLI 10/74, `pnpm gate` exit 0,
validator 0/0, `rotate.py --check` clean. The core acceptance: a three-step parent forked at step
1 yields a child naming parent/step whose journal holds the step-1 tool result with the counting
tool unmoved, finishing under its own id; a waiting parent forked at step 0 leaves `pending` off
the child. The CLI case forks a finished parent and keeps the tool run once.

**Unverified / open.** Phase 1 close: the two-process exit criterion, the phase report, and the
parent-plan check. A fork at a step with an in-doubt `intent` would fail as an unknown effect;
not covered by a test.

**Next.** Write the exit-criterion test and the Phase 1 report, close `T-42`, then mark the goal
complete.

**Blockers.** None for Phase 1; the owner-blocked rows were unchanged.

**Artifacts.** `packages/core/test/fork.test.ts`; `packages/core/src/agent/multi-step-agent.ts`;
`docs/plans/2026-10-24-phase-1-execution-plan.md`.

## 2026-10-24T20:05:00+03:00 — 1.7 landed: a run belongs to a conversation

**State.** Phase 1 items 1.1–1.7 are in the tree; only 1.8 (fork) remains. A run can carry a
conversation id, the store can name the newest run of one, and the CLI resumes it. Nothing pushed.

**Did.** `RunRecord`/`RunOptions` gained `conversationId`, written on every commit and kept on a
resume that does not name one. `RunStore.latestForConversation` is answered by both stores with a
timestamp-then-run-id tie-break and certified by a thirteenth contract mode. The CLI reads
`--conversation <id>`: it resumes the newest run of that conversation (same settlement rules as
`--resume`; `--approve` now accepts either name) or starts one tagged with the id, minting a run
id when `--run-id` is absent. `--run-id` plus `--conversation` starts a second run of the same
conversation.

**Verified.** Contract and run-store cases were red on the missing method first. The CLI case
starts a conversation, starts a second run that parks, then resumes it by conversation with the
tool run once and two records left. Core 42 files/517 tests, CLI 10/72, `pnpm gate` exit 0,
validator 0/0, `rotate.py --check` clean.

**Unverified / open.** `--conversation` together with `--resume` is accepted and `--resume` wins;
no test covers that pair. 1.8 remains.

**Next.** 1.8: fork a run from a named step.

**Blockers.** None for Phase 1; T-14, T-16, T-18, T-21 and T-39 stay owner-blocked.

**Artifacts.** `docs/plans/2026-10-24-phase-1-execution-plan.md`;
`packages/core/src/session/run-store.ts`; `packages/cli/src/run.ts`.

## 2026-10-24T19:35:00+03:00 — 1.6 landed: the CLI can park and resume

**State.** Phase 1 items 1.1–1.6 are in the tree; Wave B is half done. A durable CLI run now
writes a record, exits 3 on an approval it cannot decide, and a second invocation settles that
request and finishes. Nothing is pushed.

**Did.** `--run-id`, `--resume`, `--approve` and `--state-dir` in the parser, with
`--approve` refused unless `--resume` names the run. A durable run (`--run-id`) or a resume
gets a `FileRunStore` over `nodeRunFileSystem`; a headless process answers `pending`, so the
run parks with exit 3 and the renderer prints the exact resume command. A resume loads the record
first, so a missing directory names `--state-dir`, an absent record names the run, and a waiting
run without `--approve` prints its request id. `--approve` settles `allowed-once` and re-enters
the parked step with the task read back from the record; no model request or recorded effect is
paid for twice. A resume runbook walks the two commands.

**Verified.** CLI 10 files and 70 tests, typecheck; core untouched by the item, still 42 and 509.
`resume-e2e` parks a real `CodeAgent` at exit 3, reads the stored request id, resumes it, and
finishes at exit 0 with the tool run once and the parked model request replayed. `pnpm gate`
exit 0.

**Unverified-open.** A durable run parks once per tool call, and there is no interactive approval
prompt yet. The two-process manual run is recorded in the phase report when the last item lands.

**Next.** 1.7: `conversationId`, `latestForConversation` and `--conversation`.

**Blockers.** None. `T-14`, `T-39`, `T-16`, `T-18`, `T-21` stay owner-blocked.

**Artifacts.** `packages/cli/src/{args,errors,run,renderer,main}.ts`,
`packages/cli/test/{args,resume-e2e}.test.ts`, `docs/10-runbooks/resume-a-parked-run.md`.

## 2026-10-24T18:55:00+03:00 — 1.5 landed: a store you can keep

**State.** Phase 1 items 1.1–1.5 are in the tree; Wave B has started. Core now ships a durable
store a caller can keep: `FileRunStore` writes one JSON file per run through an injected
filesystem seam, and the CLI binds that seam to `node:fs/promises`. Nothing is pushed.

**Did.** `RunFileSystem` (`read`, `write`, `rename`, `delete`, `list`) and
`FileRunStore` in core; one file named by the escaped run id, committed via a random temporary
name and a rename, with the temporary removed when the rename fails. A stale commit is refused
before anything is written. `packages/cli/src/store.ts` adds `nodeRunFileSystem(directory)` and
`DEFAULT_STATE_DIRECTORY`; it creates the directory on first write and refuses a non-flat name.
The conformance suite now certifies the shipped store over a real temporary directory (memory,
async memory, file — twelve modes each), and `test/file-run-store.test.ts` covers the torn write.

**Verified.** Core 42 files and 509 tests; CLI 9 files and 63 tests. Both typecheck. The core
acceptance test was red on the missing module first; the CLI test was re-run red with the binding
moved aside. `pnpm gate` exit 0.

**Unverified-open.** The stale check and the rename are per-process: two processes writing one
run are fenced by the claim at the loop, not by an atomic compare-and-set in the store. The
contract's record group is the twelve existing modes; `latestForConversation` belongs to 1.7.

**Next.** 1.6: `--run-id`, `--resume`, `--approve`, `--state-dir`; park with exit 3, resume
by id and approve, with a resume runbook.

**Blockers.** None. `T-14`, `T-39`, `T-16`, `T-18`, `T-21` stay owner-blocked.

**Artifacts.** `core/src/session/file-run-store.ts`, `core/test/file-run-store.test.ts`,
`cli/src/store.ts`, `cli/test/store.test.ts`, `docs/plans/2026-10-24-phase-1-execution-plan.md`.

## 2026-10-24T18:20:00+03:00 — 1.4 landed: effects journaled, not re-run

**State.** Phase 1 items 1.1–1.4 are in the tree; 1.4 closes Wave A. A run record now carries
an effects journal: every tool effect and every model request is announced (`intent`) before
it starts and completed (`done`) after it returns. A resumed run replays finished effects,
refuses to guess at an in-doubt non-idempotent one, and retries only a tool that declares
`idempotent`. Nothing is pushed.

**Did.** `RunRecord.journal` and `JournalEntry` (stepId is the attempt id; model request is
`toolName ""`); `EffectOutcomeUnknownError`; `ToolDefinition.idempotent`;
intent/result commits serialised through one tail promise; model requests journaled and replayed
without new usage; in-flight steps kept out of the durable `memory` (a park restores the last
boundary); the answer guardrail now redacts the journal too; `CodeAgent` hands its executor a
journaled tool registry. `JournalEntry`/`JournalState` exported; the public surface pinned
`EffectOutcomeUnknownError`.

**Verified.** Core 41 files and 503 tests, including six new journal cases in
`test/journal.test.ts`: intent before the effect, crash between steps, in-doubt effect refused,
idempotent retry recorded `unknown`, model replayed, code-agent effect replayed. `pnpm gate` exit 0.

**Unverified-open.** A replay inside generated code surfaces as a tool failure, not a loop
failure (recorded in the plan, not solved). 1.1's exact commit counts are superseded by journal
writes; the store test now asserts monotonic actions and one terminal commit.

**Next.** 1.5: the file store — `FileRunStore` over a `RunFileSystem` seam in core plus the Node
binding in `packages/cli`, certified against the twelve-mode contract first.

**Blockers.** None. `T-14`, `T-39`, `T-16`, `T-18`, `T-21` stay owner-blocked.

**Artifacts.** `docs/plans/2026-10-24-phase-1-execution-plan.md`,
`core/src/session/run-record.ts`, `core/src/agent/multi-step-agent.ts`,
`core/test/journal.test.ts`.

## 2026-10-24T17:40:00+03:00 — 1.3 landed: one owner at a time

**State.** Phase 1 items 1.1–1.3 are in the tree. A run record is fenced: `generation` is the
ownership fence and `owner` names the live holder. Continuing a stored run claims it first;
a `running` record left by a dead process is repaired forward (every step kept, one synthetic
`completed` closer naming the open step, then the run finishes). Nothing is pushed.

**Did.** `RunStore.claim(runId, expectedGeneration, owner)` plus `commit(..., expectedGeneration)`
with `RunClaimedError` / `StaleWriterError`; `RunRecord` gains `owner`, `step` and `completed`;
the loop opens a step when it adds it, closes it at the boundary, claims on continuation and
repairs a crashed record; terminal commits clear the owner. The contract gained `claim` and
`stale` modes (twelve now) with rejecting counterexamples; `MemoryRunStore` and the
temporary-file double fence; glossary gained **claim** and **generation (fence)**.

**Verified.** `pnpm gate` exit 0. Core 40 files and 496 tests, including three new run-store
cases: two resumers, exactly one claim and one `RunClaimedError`; a stale writer refused with
the stored record byte-identical and still resumable; a crashed record repaired and finished.

**Unverified-open.** An interrupted step's effects still run again on resume; the journal is
1.4. The two-resumer race is proven at the store seam, not yet across two processes (1.5).

**Next.** 1.4: the effects journal — `intent` before an effect, `done` after, replay `done`,
surface in-doubt as `unknown`; starting with its red acceptance test.

**Blockers.** None. `T-14`, `T-39`, `T-16`, `T-18`, `T-21` stay owner-blocked.

**Artifacts.** `docs/plans/2026-10-24-phase-1-execution-plan.md`, `agent/multi-step-agent.ts`,
`session/run-record.ts`, `session/run-store.ts`, `test/run-store.test.ts`.

## 2026-10-24T16:55:00+03:00 — 1.2 landed: a run can park on a request

**State.** Phase 1 items 1.1 and 1.2 are in the tree. A gated call may answer `pending`: the
run commits `waiting` with a `pending` request and ends with `run.waiting`. A later agent
resumes it with `RunOptions.resume {requestId, outcome}`, settles once, and re-enters the
unfinished step. Nothing is pushed.

**Did.** Added the fifth verdict and `ToolApprovalPendingError`; record fields `pending` and
`settlements`; `RunState "waiting"`; `run.waiting` and `run.resumed`; resume validation with
typed refusals (`RunNotFoundError`, `RunNotWaitingError`, `RunRequestMismatchError`,
`RunRequestExpiredError`, `RunAlreadySettledError`, `RunApprovalMismatchError`); the session's
`waiting` status and the React label; and a gate installed on resume even without a handler.

**Verified.** `pnpm gate` exit 0. Core 40 files and 479 tests, including six new resume cases:
park with digest, settle once, second resume reports settled, wrong id, digest mismatch, expiry.

**Unverified-open.** Two processes resuming one request still race: the claim and generation
fence are 1.3. A resumed step re-asks the model; the settlement binds by digest-and-step, so a
model that changes its arguments gets a typed refusal rather than a retry.

**Next.** 1.3: ownership CAS with a claim, `generation` bumped per claim, `RunClaimed`, repair
forward — starting with its red acceptance test.

**Blockers.** None. `T-14`, `T-39`, `T-16`, `T-18`, `T-21` stay owner-blocked.

**Artifacts.** `docs/plans/2026-10-24-phase-1-execution-plan.md`, `agent/approval.ts`,
`agent/multi-step-agent.ts`, `session/run-record.ts`, `test/session-resume.test.ts`.

## 2026-10-24T16:05:00+03:00 — 1.1 landed: a run has a record

**State.** Phase 1 is open and item 1.1 is in the tree. A run is now a `RunRecord` under a
`runId`: status, generation, memory steps, timestamps. `RunStore` is `commit`/`load`; the loop
commits at one boundary per step and once as terminal. `RunOptions.checkpoint` is renamed
`runId` and the durable id is the run's event identity. Nothing is pushed.

**Did.** Added `session/run-record.ts` (version 2, forward translation of the version 1
envelope and version 0 array, `RunRecordVersionError` for newer), rewrote `run-store.ts`, moved
the loop from `saveCheckpoint` to `commitRun`, made `complete()` commit `completed` before the
event, and made a throw that escapes the loop commit `failed`. Contract suite speaks records.

**Verified.** `pnpm gate` exit 0. Core 39 files and 466 tests. Public surface pins the new
names; `pnpm typecheck` across the workspace.

**Unverified-open.** Two-process use is not testable until the file store lands in 1.5. A
legacy translation leaves `runId` empty; the caller fills it from the store key.

**Next.** 1.2: the `pending` request and `resume`, starting with the red acceptance test.

**Blockers.** None. `T-14`, `T-39`, `T-16`, `T-18`, `T-21` stay owner-blocked.

**Artifacts.** `docs/plans/2026-10-24-phase-1-execution-plan.md`, `session/run-record.ts`,
`session/run-store.ts`, `test/run-store.test.ts`.

## 2026-10-24T15:20:00+03:00 — Phase 1 opened: the durability spine

**State.** Phase 0 is closed and pushed nowhere: ten correction commits, `pnpm gate`
exit 0, core 39 files and 460 tests. The owner said "continue to next phase", so Phase 1
is now open with its execution plan and `T-42` in `in_progress`. Nothing in Phase 1 has
landed yet. All the gated rows are unchanged: `T-14` waits on registry credentials,
`T-39` on the OmniRoute phase choice, `T-16`, `T-18` and `T-21` on owner decisions.

**Did.** Wrote [`docs/plans/2026-10-24-phase-1-execution-plan.md`](docs/plans/2026-10-24-phase-1-execution-plan.md):
eight strictly ordered items, each with a pre-registered acceptance test, a rollback and
a file scope, grounded in the durability brief and decision `0023`. Opened `T-42` with
the wave split: wave A is the record, the pending request, ownership and the journal
(1.1–1.4, one loop writer); wave B is the file store, the CLI flags, the conversation and
the fork (1.5–1.8).

**Verified.** Each criterion was checked against the shipped seam before being written:
the store still saves a `RunSnapshot` under `RunOptions.checkpoint`, `RunState` has two
values, and the Phase 0.8 contract suite is the one every store item extends. This entry
is docs only.

**Unverified / open.** No Phase 1 code exists, so no acceptance test has run. Four readings
are mine to prove or amend in `## Changes`: the
record's version 2 with a dual reader for v1/v0; `pending` as a fifth approval verdict;
the digest-and-step binding of a settled approval on replay; and a core file store over an
injected filesystem seam with the Node binding in the CLI.

**Next.** Write the 1.1 acceptance test red, then the record type and the one commit
boundary.

**Blockers.** None in this phase.

**Artifacts.** `docs/plans/2026-10-24-phase-1-execution-plan.md`,
`docs/04-tasks.md:56`, `docs/research/competitors/_synthesis/15-durability-design-brief.md`.

## 2026-10-24T14:20:00+03:00 — Phase 0 closed: all ten items landed

**State.** Phase 0 is done and `T-41` is `done`: ten correction items landed, each with
its pre-registered acceptance test, its plan entry, its handoff entry and its commit.
`pnpm gate` exits 0; core reports 39 files and 460 tests. Nothing is pushed, and the
unpublished `0.1.0` still waits on `T-14`'s credentials. `T-40` (the parent research
plan) stays `in_progress`: Phase 1 has not been opened.

**Did.** 0.10: the tool-calling agent advertises tools only to a model that claims
`toolCalls`, sends the bound schema in the prompt to one that does not, reads a JSON
text reply as the answer, and spends the bounded repair turn when the text answer has the
wrong shape. The acceptance test fails twice and then succeeds inside the attempt bound,
with no tool schema on the wire. No `packages/models` change was needed —
`CustomModel` already reports `toolCalls: false`.

**Verified.** `pnpm gate` exit 0; core 39 files, 460 tests; validator 0 errors,
0 warnings; `rotate.py --check` clean.

**Unverified / open.** Phase 1 is unopened. Two items remain parked outside this phase:
`MD-10` (deferred by the owner) and `T-14` (blocked on registry credentials). The
publication hold stands until the corrections ship.

**Next.** The owner picks the next phase (or a release); `T-40` is the row to reopen.

**Blockers.** None in this phase.

**Artifacts.** `docs/plans/2026-10-24-phase-0-execution-plan.md`,
`packages/core/src/agent/tool-calling-agent.ts`,
`packages/core/src/agent/multi-step-agent.ts`,
`packages/core/test/guardrail.test.ts`.

## 2026-10-24T13:45:00+03:00 — 0.9 landed: a budget record, a typed limit, a handle

**State.** Nine Phase 0 items in (0.1–0.9). Last one is 0.10: structured output on a
model that cannot call tools.

**Did.** Added `session/budget.ts`: requested limits (turns, output tokens, total
tokens) clamped by the deployment ceiling, a `RunBudget` record on the run context and in
`RunResult.budget`, and a caller-held `RunBudgetHandle` that continues the counters into
the next run. A resumed checkpoint without a handle seeds its counters from its own steps,
so the budget does not reset. Crossing a limit ends the run with a new terminal event,
`run.limitReached`, carrying the typed reason; the session status became `limit_reached`
and the React label and CLI line were updated for it (both gates caught the missing React
entry).

**Verified.** `pnpm gate` exit 0; core 39 files, 458 tests (seven new: clamping, the
three typed reasons, the seed, the run-level limit, the shared handle and the
non-resetting resume).

**Unverified / open.** The ceiling is a module constant, not configuration; 0.9 has no
deployment-level wiring. A handle is in-memory only, so a process restart still needs the
checkpoint path to continue a budget.

**Next.** 0.10: bound a schema for a model with `toolCalls: false` and repair without a
forced tool.

**Blockers.** None.

**Artifacts.** `packages/core/src/session/budget.ts`,
`packages/core/src/agent/multi-step-agent.ts`, `packages/core/src/events.ts`,
`packages/core/test/budget.test.ts`, `packages/react/src/agent-run.tsx`,
`packages/cli/src/renderer.ts`.

## 2026-10-24T13:10:00+03:00 — 0.8 landed: the store contract, with counterexamples

**State.** Eight Phase 0 items in (0.1–0.8). Next is 0.9's budget record, then 0.10's
tool-less structured output.

**Did.** Wrote `test/contract/run-store.contract.ts`: ten store modes, each check paired
with a deliberately broken counterexample the suite must reject. Certified three
implementations — `MemoryRunStore`, an asynchronous wrapper and a temporary-file store
double that stands in for the durable file store Phase 1.5 has not built. The contract
found a real leak: `MemoryRunStore` handed out its internal steps array, so a caller that
mutated a loaded checkpoint changed the stored one. It now copies on both sides of the
boundary.

**Verified.** `pnpm gate` exit 0; core 38 files, 446 tests (the contract file alone
registers sixty).

**Unverified / open.** The file store certified here is a test double, not the 1.5
artifact; when 1.5 lands, its store joins this file and the double goes.

**Next.** 0.9: turn/output/total-token limits on the record, a typed terminal reason and
a handle that continues the budget.

**Blockers.** None.

**Artifacts.** `packages/core/test/contract/run-store.contract.ts`,
`packages/core/test/contract/run-store.conformance.test.ts`,
`packages/core/src/session/run-store.ts`.

## 2026-10-24T12:40:00+03:00 — 0.7 landed: every tool has a finite deadline

**State.** Seven Phase 0 items in (0.1–0.7). Next is 0.8's conformance suite, then 0.9's
budget record and 0.10's tool-less structured output.

**Did.** `tool()` now guards every tool with a deadline: 120 s by default, overridable
per definition, 0 to disable. The around-wrapper races the call against its timer,
replaces a result only when that timer fired, swallows a loser's late rejection, and
classifies an aborted run as cancellation rather than as a timeout. A deadline failure
is `ToolTimeoutError` (code `AGENT_TOOL_TIMEOUT`, limit in the message); the
tool-calling agent keeps that typed error instead of flattening it into a generic call
failure, and rethrows cancellation.

**Verified.** `pnpm gate` exit 0; core 37 files, 386 tests (four new: deadline failure,
cancellation classification, and the agent-level action failure carrying the code).

**Unverified / open.** A custom `Tool` implementation that does not go through `tool()`
gets no deadline; the seam guards the factory, not the interface.

**Next.** 0.8: the store conformance suite over ten failure modes.

**Blockers.** None.

**Artifacts.** `packages/core/src/tool/timeout.ts`,
`packages/core/src/tool/tool.ts`, `packages/core/src/agent/tool-calling-agent.ts`,
`packages/core/src/errors.ts`, `packages/core/test/tool.test.ts`,
`packages/core/test/tool-calling-agent.test.ts`.

## 2026-10-24T12:05:00+03:00 — 0.6 landed: a tripped guardrail leaves no blocked text behind

**State.** Six Phase 0 items in (0.1, 0.2, 0.3, 0.4, 0.5, 0.6). Next is 0.7's tool
deadline, then 0.8's conformance suite, 0.9's budget record and 0.10's tool-less
structured output.

**Did.** Wrote and enforced the rule in `MultiStepAgent.complete()`: when the output
tripwire (or the schema safety net) refuses an answer, the answering step's
`final_answer` call loses its arguments and result, its observation becomes
`Final answer: [redacted]`, and the checkpoint is re-saved before `run.failed` — so a
store never keeps the refused value. `buildTrace` scrubs a guarded run's trace the same
way and marks the run span `redacted: true`.

**Verified.** `pnpm gate` exit 0; core 37 files, 382 tests (1 new: a blocked answer is
absent from the checkpoint and the trace, which says redacted).

**Unverified / open.** A caller that persists the raw `AgentEvent` stream itself will
still see the transient `action.result` value; the rule covers the artifacts this
package writes. Nothing pushed.

**Next.** 0.7: a finite per-tool deadline, a typed `ToolTimeoutError`, cancellation
kept separate.

**Blockers.** None.

**Artifacts.** `packages/core/src/agent/multi-step-agent.ts`,
`packages/core/src/monitoring/trace.ts`,
`packages/core/test/guardrail.test.ts`.

## 2026-10-24T11:35:00+03:00 — 0.3 landed: a schema failure gets two repairs, then ends the run

**State.** Phase 0 has five items in (0.1, 0.2, 0.3, 0.4, 0.5). Wave 2 continues with
0.6, 0.7, 0.8, 0.9, 0.10.

**Did.** A schema mismatch is answered with a correction observation at most twice per
run; a third failure throws `AgentGuardrailError` naming the budget, so a
wrong-schema loop can no longer spend `maxSteps` silently. `RunContext.finishReason`
now carries why the reply ended, and a reply truncated by `length` is never repaired
(the missing part is not a correctable mistake) — it fails immediately. The attempt
count rides on the refused `final_answer` calls, not a new event kind.

**Verified.** `pnpm gate` exit 0; core 37 files, 381 tests (3 new: two repairs then a
valid answer, budget exhaustion, the length guard with one model call).

**Unverified / open.** The length guard is unit-tested through a scripted tool call
finish; the text-answer path that can actually be truncated by length is 0.10's and will
re-test it there. Nothing pushed.

**Next.** 0.6 (guardrail redaction rule), then 0.7's tool deadline.

**Blockers.** None.

**Artifacts.** `packages/core/src/agent/multi-step-agent.ts`,
`packages/core/src/agent/tool-calling-agent.ts`,
`packages/core/test/guardrail.test.ts`.

## 2026-10-24T11:05:00+03:00 — 0.4 landed: egress is a policy the backends honour or refuse

**State.** Phase 0 Wave 1 is complete: 0.1, 0.2, 0.5 and 0.4 are in, each with its
pre-registered acceptance test and a green gate. Wave 2 (0.3, 0.6, 0.7, 0.8, 0.9, 0.10)
starts next.

**Did.** Added `EgressPolicy` (`unmanaged | deny-all`) beside `network` on the
exec-remote seam, where `network` stays a description of reach. E2B enforces deny-all by
passing the vendor's own outbound rule at create (the client seam carries the decision)
and reports `network: "none"`; Docker and process throw the new
`EgressUnsupportedError` before an image is built or an interpreter spawned, so the
option is never accepted and ignored. The root entry exports the refusal and the type.

**Verified.** `pnpm gate` exit 0; exec-remote 12 files, 92 tests (3 new: seam create
option, docker refusal without a build, process refusal without a spawn).

**Unverified / open.** The vendor mapping itself is behind the eager client seam, so no
test reaches the E2B SDK's own `network` field; a live denial is unproven (the suite has
never touched a live sandbox). Nothing pushed.

**Next.** Wave 2, in plan order: 0.3 (approval policy hook), then 0.6/0.7/0.8/0.9/0.10.

**Blockers.** None.

**Artifacts.** `packages/exec-remote/src/sandbox.ts`,
`packages/exec-remote/src/backends/e2b.ts`,
`packages/exec-remote/src/errors.ts`.

## 2026-10-24T10:45:00+03:00 — 0.5 landed: a checkpoint says which format it is

**State.** Phase 0 Wave 1 has 0.1, 0.2 and 0.5 in. 0.4 (remote egress) is the last Wave 1
item and runs beside the others on `packages/exec-remote/**`, so it can start now.

**Did.** `RunSnapshot` is now `{formatVersion, steps}`; `translateSnapshot` reads a
bare step array as version 0 and normalises it, and a declared version newer than
`RUN_SNAPSHOT_VERSION` fails the run with `RunSnapshotVersionError`
(`AGENT_SNAPSHOT_VERSION`) rather than being half-read. `RunStore.load` accepts either
shape, so an existing store compiles unchanged; `MemoryRunStore` stores the envelope.
Translation is public: a store outside this tree needs it to migrate a checkpoint.

**Verified.** `pnpm gate` exit 0; core 37 files, 378 tests (8 new snapshot tests,
including a legacy-store resume and the newer-version refusal).

**Unverified / open.** Nothing pushed.

**Next.** 0.4: `egress` on the remote executor seam, deny-all mapped to the vendor for
E2B and refused typed for Docker and process before a guest starts.

**Blockers.** None (Docker/process refusal is the planned outcome, not a blocker).

**Artifacts.** `packages/core/src/session/run-store.ts:1`,
`packages/core/src/errors.ts:128`, `packages/core/test/run-store.test.ts:51`.

## 2026-10-24T10:35:00+03:00 — 0.2 landed: the answer schema binds to `final_answer`

**State.** Phase 0 Wave 1 has two items in: 0.1 (approval naming) and 0.2 (schema
binding). `ModelCapabilities.structuredOutput` is deleted, so the model seam no
longer declares a capability nothing honours. 0.5 and 0.4 remain.

**Did.** A tool-calling agent now receives the bound `outputSchema` as the
`final_answer` parameter schema `{answer: <schema>}`; a code agent receives it as a
`FINAL ANSWER SCHEMA` paragraph in its prompt. A mismatch returns as an observation
on both paths — `action.failed` for a structured call, an appended error for a code
step — and the loop continues; `complete()` keeps the schema as its last check.
Deleted `structuredOutput` from `ModelCapabilities` and its three adapter
assertions; added the schema seam (`answerJsonSchema`, `finalAnswerSpec`,
`answerSchemaText`, `invalidAnswer`) to the base loop.

**Verified.** `pnpm gate` exit 0; core 37 files, 370 tests; models 13 files green.

**Unverified / open.** Nothing pushed.

**Next.** 0.5: `RunSnapshot` becomes `{formatVersion, steps}`, a legacy bare array
translates, a newer version refuses typed, and the resume tests must stay green.

**Blockers.** None.

**Artifacts.** `packages/core/src/agent/multi-step-agent.ts`,
`packages/core/test/guardrail.test.ts:54`,
`docs/plans/2026-10-24-phase-0-execution-plan.md:117`.

## 2026-10-24T10:20:00+03:00 — 0.1 landed: an approval names its call and its arguments

**State.** Phase 0 Wave 1 is under way and 0.1 is done. An approval carries
`requestId` (the tool call id) and a stable `digest` of the validated arguments; the
answer is the closed set `allowed-once | rejected | cancelled | unavailable`, a
boolean stays shorthand, a verdict for another call or another input is refused, a
throwing handler fails closed as `unavailable`, and `approvalPolicy: "never"`
refuses before the handler runs. Every ask emits one `approval.decided` event, and
`AgentSession` keeps the same records in its snapshot as `approvals`. 0.5 and 0.4
are untouched; 0.2 is next.

**Did.** New `packages/core/src/utils/digest.ts`; rewrote
`packages/core/src/agent/approval.ts`; gated tools in `multi-step-agent.ts` with a
per-step sink; both flavours emit decisions; `agent-session.ts` projects them; the
CLI renders the event; the event fixture and the approval suite (eight cases)
updated; the execution plan's Changes section records the one-event decision.

**Verified.** `pnpm gate` exit 0; core 37 files, 367 tests; typecheck clean across
the workspace.

**Unverified / open.** Nothing pushed. The production build ran inside the gate;
no package was published.

**Next.** 0.2: bind `outputSchema` to `final_answer` in both flavours, return a
mismatch as an observation, and delete `ModelCapabilities.structuredOutput` — its
acceptance test comes first.

**Blockers.** None.

**Artifacts.** `packages/core/src/agent/approval.ts:1`,
`packages/core/src/agent/multi-step-agent.ts:139`,
`docs/plans/2026-10-24-phase-0-execution-plan.md:170`.

## 2026-10-24T10:05:00+03:00 — Phase 0 opened; T-41 in progress

**State.** The program is approved and Phase 0 is open. Wave 1 is 0.1 (approval
naming), then 0.2 (schema on `final_answer`) and 0.5 (stored-record version), with
0.4 (egress axis) running beside them on `packages/exec-remote/**`. Decisions
0020–0025 are accepted; nothing in the tree is source-changed yet.

**Did.** Wrote `docs/plans/2026-10-24-phase-0-execution-plan.md` (waves, per-item
acceptance tests, write scopes, rollbacks); activated the parent plan and pointed
Phase 0 at it; opened `T-41` and moved `T-40` to in progress; trimmed ten task
rows to fit the 4096-byte inline cap.

**Verified.** `validate_context.py`: 0 errors, 0 warnings; `rotate.py --check`
clean; tasks region 3847 bytes.

**Unverified / open.** No source edits yet, so `pnpm gate` is unchanged from
`0c03940`. 0.1 is the first code item.

**Next.** Implement 0.1: `requestId` + digest + closed outcome set + `never`
policy + one approval event per ask, red test first.

**Blockers.** None. `T-14` still waits on registry credentials.

**Artifacts.** `docs/plans/2026-10-24-phase-0-execution-plan.md:1`,
`docs/04-tasks.md:56`.

## 2026-10-24T09:45:00+03:00 — the delegation ruling lands: no blackboard; the approved intake is folded into the plan

**State.** Decisions 0020–0025 are accepted. `0025` answers `MA-05`: no shared
data blackboard; a typed report, a message that is a record entry delivered at the
recipient's next step, and a claim board only when a background child exists,
carrying claims and never data. Delegation ships opt-in; the team shelf (a named
peer roster, nine tools, a client panel) is out of scope. The plan now carries the
dive's ten adoptable items: 0.1 and 0.4 gain the closed approval outcomes, the
`never` policy, the turn-enclosed ask and the deny-only stage; 0.5 one migration per
integer; 0.7 the around-wrapper deadline; 0.8 the interface contract suite; 0.9 the
clamped record budget; 1.3 repair-forward. Phase 2 is cut into two slices.

**Did.** Wrote `docs/09-decisions/0025-no-blackboard.md` and its index row; edited
the plan's header, non-goals, six Phase 0 rows, 1.3, the Phase 2 section (two
slices; send 2.6, wait 2.7, claim board 2.8), the risk note, the open questions
(`MA-05` closed) and the Tasks note.

**Verified.** `validate_context.py`: 0 errors, 0 warnings; `rotate.py --check`
clean; `pnpm --filter docs-site test`: 25 passed. No source or test file changed,
so `pnpm gate` was not run.

**Unverified / open.** The program is still `Authorized by: not yet approved` and
`T-41` stays unopened. No package source changed.

**Next.** The owner approves the program; then write the Phase 0 execution plan and
start Wave 1 (0.1, 0.2, 0.5, with 0.4 beside them on `exec-remote`).

**Blockers.** Program approval; registry credentials for `T-14`.

**Artifacts.** `docs/09-decisions/0025-no-blackboard.md:1`,
`docs/plans/2026-10-22-apply-the-competitor-findings-plan.md:95`.

## 2026-10-24T09:20:00+03:00 — deepseek-harness filed as a post-synthesis dive; its team model answers the delegation question

**State.** The harness we run inside is dive twenty-two: five files under `docs/research/competitors/deepseek-harness/` plus a register addendum row, read at `687f282e86` (MIT, 0.2.1-rc.2; the owner's rc.3 is newer and changes client menus only). No package source changed; the plan is unapproved and nothing from this dive is applied to it.

**Did.** Read the team subsystem page, both team READMEs, the design note and its rejected alternatives, the subagent seam, approval, jobs, goal and plan, and 117 team commits across seven waves. Filed: a flat roster of named continuable children, peer messages as inbox writes at a step boundary, a task board of claims rather than data, wait edges with a typed `noProgress`, and closed approval outcomes with a per-session `never` policy. Also recorded what not to copy: the durable mailbox that became dead decoder code, nine tools before a usage shape, separate profile layers, a shared checkout with advisory write scopes.

**Verified.** Validator 0/0 after this rotation; harness paths are prefixed `clone:/` so they never resolve into this tree; contracts in all five files. Not verified: the adjacent-feature sweep was still running at filing time.

**Unverified / open.** `MA-05` is now answerable from evidence — no blackboard for data, messages as record entries, a claim board only when background children exist — but the owner has not decided. The program is unapproved, so no phase row is open.

**Next.** Brainstorm the five adoptable ideas and get the `MA-05` wording and a Phase 2 amendment approved or rejected.

**Blockers.** `T-40` on approval; `T-14` on credentials and `0024`.

**Artifacts.** `docs/research/competitors/deepseek-harness/`; `docs/research/competitors/README.md` addendum.

## 2026-10-24T08:05:00+03:00 — five of the six design questions are decided; delegation is the last one open

**State.** Decisions `0022` (refuse list), `0023` (one identity per run) and `0024` (publication ordering) are accepted, and the plan records the two-wave Phase 0 cut. No package source changed. `MA-05` waits on an explanation of the delegation model; `MD-10` is deferred by the owner.

**Did.** Adopted the study's refuse list as the boundary with each reopen trigger paraphrased, holding the blackboard row for the delegation answer; fixed the run vocabulary (`runId`, `waiting`, `pending`, `resume`, and the public `checkpoint` option renamed in Phase 1.1); made 0.1.0 wait for the correction pass. Folded all three into the plan: non-goals cite `0022`, Phase 1.1 carries the rename, 1.6 names `--resume <runId>`, Phase 0 gained its wave sequencing, and four open questions closed.

**Verified.** Validator 0 errors and 0 warnings; `rotate.py --check` clean; docs-site suite passes with three new decisions linked from the index and the plan.

**Unverified / open.** `MA-05`: the owner asked what the delegation process actually is and whether agents form teams or message each other, so the answer comes before the decision. `MD-10` stays open deliberately. The program itself is still unapproved, so no phase row is open.

**Next.** Explain the delegation model — typed child report, transfer, background child, steering, no peer messaging — then decide `MA-05`, then write the Phase 0 execution plan.

**Blockers.** `T-14` on credentials and now on `0024`; `T-40` on program approval.

**Artifacts.** `docs/09-decisions/0022-the-refuse-list-is-the-boundary.md`; `0023-one-identity-per-run.md`; `0024-publication-waits-for-corrections.md`; `docs/research/competitors/_synthesis/17-multi-agent-brief.md:88-106`.

## 2026-10-22T15:20:00+03:00 — Docker abandons the published Jupyter port for exec, so deny-all becomes enforceable there too

**State.** Decision `0021` accepted; `0020` stands with its Docker clause superseded. No source changed.

**Did.** Recorded the owner's choice of the exec transport: one long-lived `docker exec -i` Python process speaks the frame protocol over stdio, the container is created with `network mode` derived from egress, no port is published, readiness is a handshake frame, and `jupyter.ts` plus the WebSocket options are deleted. Added Phase 4.8 for the L-sized transport, made 0.4 say Docker refuses until it lands, and closed the Docker open question.

**Verified.** Validator 0 errors and 0 warnings; `rotate.py --check` clean; docs-site suite passes with the new decision linked from the index and the plan.

**Unverified / open.** The transport is unbuilt, so deny-all is enforced only by E2B today and Docker refuses. Signal-to-guest interruption and stdio buffering are the two design hazards the phase plan must cover.

**Next.** The owner decides the six remaining questions below (vocabulary, blackboard, retrieval, refuse list, publication timing, execution wave); then Phase 0's execution plan.

**Blockers.** `T-14`; `T-40` on plan approval.

**Artifacts.** `docs/09-decisions/0021-docker-exec-transport.md`; `packages/exec-remote/src/backends/docker.ts:25-36`, `:120-158`.

## 2026-10-22T15:05:00+03:00 — a capability must now be consulted or enforced: the two blocking questions are answered

**State.** Decision `0020` is accepted and the plan's Phase 0 is unblocked; no package source changed. The owner approved the egress answer (A) and the output answer (E) after a session that read the code behind both bags rather than the study's summary of them.

**Did.** Wrote `docs/09-decisions/0020-a-capability-is-a-claim.md`: four clauses (a bag field has a read site or is not a capability; every claim names its consuming site and its test; description and policy are separate axes; a backend refuses what it cannot honour) and two applications. Egress gains an `egress` policy axis beside `network`: e2b passes the vendor's deny through its seam, docker and process refuse typed, allow-lists wait for a fetch capability. Output drops `structuredOutput` instead of gaining a mode enum: the schema binds to `final_answer` in both flavours and a mismatch becomes a repair observation. Folded both into Phase 0 rows 0.2, 0.4 and 0.10, marked the two questions answered, added the Docker deny-all deferral, and cleared the plan's four leftover template placeholders.

**Verified.** `python scripts/validate_context.py --root . --baseline docs/.baseline.json` reports 0 errors and 0 warnings; `python scripts/rotate.py --check` is clean; `pnpm --filter docs-site test` passes, including the unresolved-link check over the new decision and its index row.

**Unverified / open.** The plan itself is still draft: the owner approved the two decisions, not the program. Six questions remain, all non-blocking. Docker deny-all needs a sidecar or an exec-based transport, deferred to the guest contract. `0020`'s follow-ups are the Phase 0 items, so none of them has a bite-sized plan yet.

**Next.** The owner approves the program and picks Phase 0; its execution plan is the first artifact of the work, and 0.2 is the smallest entry into it.

**Blockers.** `T-14` unchanged; `T-40` waits on plan approval. Nothing else new.

**Artifacts.** `docs/09-decisions/0020-a-capability-is-a-claim.md`; `docs/plans/2026-10-22-apply-the-competitor-findings-plan.md:50-61`; `docs/09-decisions/README.md:31`.

## 2026-10-22T14:15:00+03:00 — the findings became a six-phase plan; nothing approved, nothing built

**State.** `a8573e1` plus this entry; the study's ranked backlog is now sequenced into a plan with phases, exit criteria, risks and rollback. No package source changed.

**Did.** Wrote `docs/plans/2026-10-22-apply-the-competitor-findings-plan.md`: Phase 0 truth pass (ten small items), Phase 1 durability spine (record, pending request, owner, journal, file store, CLI — strictly ordered), Phase 2 delegation, Phase 3 memory and streams, Phase 4 protocol and tool breadth, Phase 5 observation and cost, Phase 6 model depth; pointed `T-40` at it.

**Verified.** Validator reports 0 errors and 0 warnings; `rotate.py --check` is clean; the docs-site suite passes 25 tests.

**Unverified / open.** Owner approval; eight open questions, of which `EX-06` (enforce or remove) blocks Phase 0.4 and the API posture blocks its changeset. No phase has a bite-sized execution plan yet.

**Next.** The owner answers the two blocking questions and picks Phase 0; its execution plan is the first artifact of the work.

**Blockers.** `T-14` unchanged; `T-40` waits on approval.

**Artifacts.** `docs/plans/2026-10-22-apply-the-competitor-findings-plan.md`; `docs/research/competitors/_synthesis/20-ranked-backlog.md`.

## 2026-10-21T19:55:00+03:00 — the competitor study is filed: 22 dives, 565 gap rows, and a ranked backlog nobody has started

**State.** `e6b4661` plus this session's untracked research tree; no package source changed. `docs/research/competitors/` holds thirteen deep dives and nine profiles, 22 folders and about 13.6k lines, plus a synthesis layer: the baseline, the long-tail sweep, lane briefs 15–19, two verification records, the gap matrix and the ranked backlog.

**Did.** Swept the field one repository at a time through seven teammates: clone at a pinned commit, read the loop and the state model at source, file five files for a deep dive and four for a profile. Then synthesised: a 75-row heat table over the 97 baseline ids, five lane briefs, `30-findings-about-us.md` (eight row corrections, ten candidate rows we never wrote down), and `20-ranked-backlog.md` — 39 items in six releases, a refuse list, and the trigger that would reopen each deferral. Brief verification checked 243 citations, found two wrong targets and fixed them in place; the record of the wrong values stays in `06b`.

**Verified.** `python scripts/validate_context.py --root . --baseline docs/.baseline.json` reports 0 errors and 0 warnings; `pnpm --filter docs-site test` passes 25 tests including the unresolved-link check. No competitor code was copied or executed; every clone sits under the gitignored `reference/competitors/`.

**Unverified / open.** None of the backlog is implemented. `strands` documentation was unreachable, so its doc-derived claims are marked declared; the OmniRoute findings are untouched by this session.

**Next.** T-40: the owner picks the first release from `20-ranked-backlog.md`; R1 is nine small items behind seams we already export.

**Blockers.** None new; T-14, T-16, T-18, T-21, T-25 and T-39 unchanged. T-30 is closed: the event is emitted and tested.

**Artifacts.** `docs/research/competitors/README.md`; `_synthesis/10-gap-matrix.md`; `_synthesis/20-ranked-backlog.md`; `_synthesis/30-findings-about-us.md`.

## 2026-10-21T19:05:00+03:00 — OmniRoute needs no code: gateway support is a documented recipe, and the package is the owner's call

**State.** `e6b4661` plus this session's records; no source file changed. A delegated investigation answered "add OmniRoute support": the shipped `OpenAICompatibleModel` already serves the gateway's `/v1` surface unmodified, verified against the frame shapes OmniRoute 3.8.53's own source emits.

**Did.** Cloned OmniRoute read-only and ran two research shards with teammates; filed `docs/research/2026-10-21-omniroute-gateway-support.md` with its two shards (`omniroute-api-surface.md`, `omniroute-integration-notes.md`); opened T-39; added one lesson to `docs/memory/general.md`.

**Verified.** Two throwaway Node probes (outside the tree) drove the unmodified `packages/models/dist` against a stand-in on `127.0.0.1:20128`: non-streaming text, `tool_calls`, streamed deltas, `[DONE]`, streamed usage, and all four gateway stream irregularities — a keepalive frame, an error-as-data frame with no key in the message, a `choices: []` usage chunk, and a synthesized finish. `python scripts/validate_context.py --root .` reports no error in any file this session wrote; every error in that run is inside `docs/research/competitors/**`, an untracked tree a concurrent writer was still creating during this session.

**Unverified / open.** No live OmniRoute instance was contacted (it needs a provider account); per-provider tool fidelity across ~375 providers and the fallback path's ordering are unread; no test or gate ran, because no code was written.

**Next.** T-39: the owner picks phase 0 (a docs page, an example and one hand-made gateway fixture, no decision needed) or phase 1 (open the pre-registered `models-gateway` package, which needs a new decision record).

**Blockers.** T-39 on that phase choice; T-14, T-16, T-18, T-21 and T-25 unchanged.

**Artifacts.** `docs/research/2026-10-21-omniroute-gateway-support.md`; `docs/design/2026-10-12-smolagents-ts-v1-design.md:664-669`; `docs/09-decisions/0019-post-0.1.0-roadmap-is-s7-s11.md:35-40`.

## 2026-10-21T16:20:00+03:00 — pushed: CI green on all six jobs, and Pages deployed only after it

**State.** `main` is pushed as `39566c1..e6b4661` (26 commits, including remediation `5b5fab8` and records `e6b4661`). CI run 39604784765 succeeded on all six jobs (gate on node 22, 24 and 26; runtime on node, bun and deno), with `version:check` in the chain; the context workflow run 39604784744 succeeded; Pages run 39605192267 built and deployed through `workflow_run`, so the site now waits for a green CI instead of deploying every push.

**Did.** Pushed the branch and watched both workflows with `gh run watch`.

**Verified.** `gh run view 39604784765` reports conclusion success with every job success; `gh run view 39605192267` reports success and the site is https://ahmadmhmdsy.github.io/smolagents-ts/ ; local `git status --short` is empty and `git worktree list` shows only the main tree.

**Unverified / open.** This records the state at `e6b4661`; this entry is a later commit and its own CI run is separate. 0.1.0 is still unpublished (T-14 needs registry credentials), and the follow-up items in the previous entry stand.

**Next.** T-14 publish when the credentials arrive; fold the two `checks.py` hardening items into a reviewed change.

**Blockers.** T-14 needs registry credentials; T-16, T-18, T-21, T-25 need the owner's decision.

**Artifacts.** https://github.com/ahmadmhmdsy/smolagents-ts/actions/runs/39604784765 ; https://github.com/ahmadmhmdsy/smolagents-ts/actions/runs/39605192267 ; https://ahmadmhmdsy.github.io/smolagents-ts/

## 2026-10-21T16:10:00+03:00 — remediation committed, eleven-stage gate green, stale worktrees gone

**State.** HEAD `5b5fab8` is the review remediation on top of the four merged fix branches; the tree is clean. `pnpm gate` (eleven stages) exits 0: 134 test files / 945 tests, eleven packages built, publint/attw clean, `ci:check` OK, pack smoke green (11 tarballs incl. the `mcp/stdio` and `exec-remote` subpaths), site build green (76 pages). 32 stale worktrees (28 review exports, 4 merged fix worktrees) are removed and pruned; one empty ignored directory is held by a running process. CI has not run on this tree; `main` is not pushed yet.

**Did.** Committed version identity (0.1.0 in eleven packages, `version:check` in gate and CI, changelogs, publish runbook), executor hardening (process env allow-list, `network: "direct"`, write-time log caps, Docker port/memory/pid limits, the rule's Contract paragraph), the CLI bin symlink guard, StrictMode, the docs-site skip link, CI-gated Pages, the self-reading pack smoke, and the docs truth pass.

**Verified.** `pnpm gate` exit 0 at `5b5fab8` (`.superpowers/gate-output.txt`); validator 0 errors, no unbaselined warning; `git worktree list` only main; clean tree.

**Unverified / open.** CI and Pages have not run on the pushed tree. T-14 needs registry credentials. Backend `SandboxRunResult.outputs` stays step-bounded; the dockerode `HostConfig` mapping is type-checked only; the two `checks.py` hardening items are unscheduled.

**Next.** Push `main`, watch CI, confirm Pages deploys only the CI-proved sha.

**Blockers.** T-14 needs registry credentials; T-16, T-18, T-21, T-25 need the owner's decision.

**Artifacts.** `docs/reports/2026-10-21-full-project-review.md` (addendum); `docs/09-decisions/0019-post-0.1.0-roadmap-is-s7-s11.md`; `docs/10-runbooks/gate.md`; commit `5b5fab8`.

## 2026-10-21T15:55:00+03:00 — the review's fixes are merged, and the docs truth pass closes its drift

**State.** The 2026-10-21 review's fixes are merged as four commits (`e2c18fa`, `c5c4f5a`, `3c8d776`, `b323ae6`; HEAD `b323ae6`). This session ran the docs truth pass it asked for. 0.1.0 is unpublished; CI has never run on this tree. The 2026-10-16 entry's "whole post-0.1.0 roadmap" line overstated: S7–S11 was the closed roadmap, and 0018's sixth gap was never scheduled — 0019 records that.

**Did.** `scripts/_packmodel.py` skips `.claude`, so ignored worktree copies stop failing validation. `docs/10-runbooks/gate.md` lists the eleven stages in `package.json` order with eleven-package counts and the newest verified gate. `docs/06-glossary.md` and `docs/07-sources-of-truth.md` are corrected. `docs/09-decisions/0019-post-0.1.0-roadmap-is-s7-s11.md` supersedes 0018's sixth gap. `docs/04-tasks.md` marks T-14, T-16, T-18, T-21, T-25 `blocked`; `docs/08-coordination.md` keeps T-13 `stale` and records this claim; the plans are marked landed. Stale test counts in every scoped entry are re-measured, `docs/memory/general.md` gains a lesson correcting the `network` reading, and `docs/.baseline.json` absorbs the two contract warnings with a 2026-11-20 review date.

**Verified.** `python scripts/validate_context.py --root .` exit 0, 0 errors, 16 baselined warnings; `--baseline` reports none new. `python scripts/selftest.py` pass, 23 tests. Own runs (files / tests): core 37 / 363, cli 8 / 59, react 11 / 51, tools 7 / 32, models 13 / 71; five more come from their owners' runs today.

**Unverified / open.** No full gate at `b323ae6`; other remediation scopes were uncommitted, so the tree is not the merged tree.

**Next.** Run the full gate on the merged tree and record it as the runbook's newest verified gate.

**Blockers.** T-14 needs registry credentials; T-16, T-18, T-21, T-25 need the owner's decision.

**Artifacts.** `docs/reports/2026-10-21-full-project-review.md`; 0019; `docs/10-runbooks/gate.md`.

## 2026-10-16T21:20:00+03:00 — S11 lands: guardrails halt a run, the schema binds the final answer

**State.** Pre-release and clean. S11 (guardrails and structured output) is complete: the milestone reads `done`, its row (T-38) is archived, and no live task row is open. S7 through S11 — the whole post-0.1.0 roadmap — have landed this session; only the standing later candidates remain unscheduled.

**Did.** `AgentOptions` gained `guardrails` (an `input` and an `output` tripwire) and `outputSchema` (a caller-supplied zod schema). The loop runs the input tripwire after `run.started` (before the model is asked), and both output checks in one shared `complete()` choke point serving both completion paths (the code agent's final call and the tool-calling agent's final answer): a tripped wire or a schema mismatch emits `run.failed` with a new `AgentGuardrailError` (code `AGENT_GUARDRAIL`) instead of `run.completed`, and a passing schema reports its validated value as the output.

**Verified.** Core suite 36 files and 340 tests, exit 0. `packages/core/test/guardrail.test.ts` (5 cases) covers an input halt (proving the model was not asked, via an empty script), an input pass, an output halt, a schema reject and a schema accept-and-coerce. `pnpm typecheck`, `lint` and `pnpm gate` exit 0.

**Open.** A tripwire returns a reason string rather than throwing — one function per direction, composed by the caller; no array form. `run()` rebuilds errors from event data, so the failure is an `AgentError` carrying the guardrail name and code, not an `AgentGuardrailError` instance.

**Next.** No scheduled milestone remains. Likely next is a fresh roadmap or the first release (T-14 publish), which waits on the owner's registry credentials.

**Blockers.** None. T-14, T-16, T-18, T-21 and T-25 wait on the owner.

**Artifacts.** `packages/core/src/agent/guardrail.ts`; `packages/core/src/errors.ts`; `packages/core/test/guardrail.test.ts`; `docs/01-project.md`; `docs/plans/2026-10-16-post-0.1.0-roadmap-plan.md` (Phase 5).

## 2026-10-16T20:45:00+03:00 — S10 lands: a session continues the agent's memory across turns behind the store seam

**State.** Pre-release and clean. S10 (persistent sessions and memory) is complete: the milestone reads `done`, its row (T-37) is archived, and no live task row is open. S7 through S10 have landed this session.

**Did.** Gave `AgentSession` an `AgentSessionOptions.checkpoint` and made `send(task, { reset })` thread it into `agent.run`: with a checkpoint set, a turn continues the agent's prior memory (`reset:false`, checkpointed by the S8 store seam); with none, each turn is fresh. A new session naming the same checkpoint over the same `RunStore` reads the earlier turns. No new store type — the session reuses `RunStore`, so S10 is one option and one line.

**Verified.** Core suite 35 files and 333 tests, exit 0. `packages/core/test/session-persistence.test.ts` runs one session to a checkpoint, then a fresh agent and session over the same `MemoryRunStore` read the first turn's task; a second case shows no checkpoint starts fresh. `pnpm typecheck`, `lint`, `depcruise` and `pnpm gate` exit 0.

**Unverified / open.** Only the agent's memory persists; the session snapshot (the React step view) is not rehydrated from the store, so a reload shows an empty step list though the model still sees prior turns. A `SessionStore` for the snapshot is deferred.

**Next.** Start S11 (guardrails and structured output): a guardrail seam with input/output tripwires and a schema-bound final answer.

**Blockers.** None. T-14, T-16, T-18, T-21 and T-25 wait on the owner.

**Artifacts.** `packages/core/src/session/agent-session.ts` (`AgentSessionOptions`); `packages/core/test/session-persistence.test.ts`; `docs/01-project.md` (S10 `done`); `docs/plans/2026-10-16-post-0.1.0-roadmap-plan.md` (Phase 4).

## 2026-10-16T20:35:00+03:00 — S9 lands: an event-stream trace exporter and an eval harness over the golden run

**State.** Pre-release and clean. S9 (observability and evaluation) is complete: the milestone reads `done`, its row (T-36) is archived, and no live task row is open.

**Did.** Added `buildTrace` (`monitoring/trace.ts`): it folds an `AgentEvent` stream into one OTel-shaped `TraceSpan` tree — a `run` root with a child span per step, planning pass and tool call, status and attributes from the events, an injected clock for deterministic replays, advisory `.delta` events skipped. Added `scoreRun` (`monitoring/eval.ts`): it checks a completed run against a transcript's output, state, action-step count and event-type sequence, returning a readable per-check list. Exported and pinned both. Committed S7+S8 as `ccd7a50` first.

**Verified.** Core suite 34 files and 331 tests, exit 0. `packages/core/test/observability.test.ts` drives the existing `fibonacci` golden fixture once, folds its event stream into a trace, scores it (`pass: true`), and shows a mismatched `actionSteps` fails with a named detail. `pnpm typecheck`, `lint`, `depcruise` and `pnpm gate` exit 0.

**Unverified / open.** `buildTrace` folds an already-collected stream; it does not wrap a live `agent.stream()` as a sink, and there is no OTel SDK adapter or exporter transport — both are additive on the same seam. `scoreRun` compares by JSON value, enough for a transcript's scalar/array fields.

**Next.** Start S10 (persistent sessions and memory): a session that persists across runs behind the store seam, so a second run reads the first run's memory.

**Blockers.** None. T-14, T-16, T-18, T-21 and T-25 wait on the owner.

**Artifacts.** `packages/core/src/monitoring/trace.ts`; `packages/core/src/monitoring/eval.ts`; `packages/core/test/observability.test.ts`; `packages/core/test/golden/fibonacci.transcript.json`; `docs/01-project.md` (S9 `done`); `docs/plans/2026-10-16-post-0.1.0-roadmap-plan.md` (Phase 3).

## 2026-10-16T17:55:00+03:00 — S8 lands: a run checkpoints and resumes, and an approval gate holds a tool call

**State.** Pre-release and clean. S8 (durable runs and human-in-the-loop) is complete: the milestone reads `done`, its live row (T-35) is archived, and no S8 row is open.

**Did.** A step now serializes to plain JSON (`StepJSON`, `stepToJSON`/`stepFromJSON` in `memory/steps.ts`, identity and timing included) with `AgentMemory.toJSON`/`restore`. Added the `RunStore` seam plus a `MemoryRunStore` (`session/run-store.ts`) and the approval seam `withApproval`/`ApprovalHandler`/`ToolApprovalError` (`agent/approval.ts`). Wired `AgentOptions.store`/`approve` and `run(task, { reset, checkpoint })` into `MultiStepAgent`: `reset:false` loads the checkpoint and continues, each completed step saves, and `approve` rebuilds the registry through `withApproval` so both agent flavours gate at the one seam. Exported and pinned the five new names.

**Verified.** Core suite 33 files and 325 tests, exit 0. `run-store.test.ts` stops a run at `maxSteps`, resumes it from a `MemoryRunStore` checkpoint with `reset:false`, and finishes; `approval.test.ts` (4 cases) proves a denied call never runs the tool. `pnpm typecheck`, `lint`, `depcruise` (288 modules) exit 0.

**Unverified / open.** Only in-memory checkpointing ships; a durable store implements the same seam (S10). Resume rebuilds memory only — it does not re-emit prior events. A mid-step interrupt still ends the run.

**Next.** Start S9: an `AgentEvent` trace exporter seam and a golden-transcript eval harness.

**Blockers.** None. T-14, T-16, T-18, T-21, T-25 wait on the owner.

**Artifacts.** `packages/core/src/session/run-store.ts`; `packages/core/src/agent/approval.ts`; `packages/core/src/memory/steps.ts`; `packages/core/src/agent/multi-step-agent.ts`; `packages/core/test/run-store.test.ts`; `packages/core/test/approval.test.ts`.

## 2026-10-16T15:30:00+03:00 — S7 closes: the example app delegates to a child agent end to end

**State.** Pre-release and clean. S7 multi-agent is complete: the milestone reads `done`, its live task row (T-34) is archived, and T-35 (S8) is the live row.

**Did.** Closed S7 by proving delegation in the example app: added `createDelegationRun()` to `examples/vite-app/src/agent.ts` — a `CodeAgent` whose scripted program calls a managed agent (`researcher`) from sandboxed QuickJS code — and `examples/vite-app/test/delegation.test.ts` drives it through the real executor. Recorded S7 `done` in the spec, marked and archived T-34, opened T-35 (S8: resumable state plus an approval seam), and updated the roadmap plan.

**Verified.** `pnpm vitest run --project example-vite-app` 3 files and 8 tests, exit 0; `pnpm gate` exit 0 (pack-smoke OK, site 74 pages). Docs: validator 0 errors, `rotate --check` exit 0.

**Unverified / open.** The delegation demo is not wired into the example's React UI — only its factory and test exist, so the page still renders the greet demo. That is a deliberate skip, not a gap in S7. Child-to-parent event forwarding stays out of scope.

**Next.** Start T-35 (S8): design the store/resume seam, then the approval seam.

**Blockers.** None. T-14 (publish), T-16, T-18, T-21 and T-25 wait on the owner.

**Artifacts.** `examples/vite-app/src/agent.ts` (`createDelegationRun`); `examples/vite-app/test/delegation.test.ts`; `docs/04-tasks.md`; `docs/01-project.md` (S7 `done`); `docs/plans/2026-10-16-post-0.1.0-roadmap-plan.md` (Phase 1).

## 2026-10-16T14:20:00+03:00 — S7's core lands: a manager delegates to a child agent exposed as a tool, with no change to the loop

**State.** Pre-release and clean. S7 multi-agent is implemented and verified at the library level; only the example-app delegation run is outstanding, so the milestone reads `in_progress`.

**Did.** Added `managedAgent()` (`packages/core/src/agent/managed-agent.ts`): it wraps a child agent as a tool taking a `task` (plus optional `additional_args`), wraps the task in upstream's managed-agent prompt, runs the child, and wraps the answer in the report prompt. `AgentOptions.managedAgents` folds each child into the manager's tool registry, so both `CodeAgent` and `ToolCallingAgent` execute and advertise it with no loop change; the prompt lists them in a "team members" section apart from the tool list. Exported `managedAgent` and `MANAGED_AGENT_INPUT_SCHEMA`; updated the public-surface pin and the template drift test.

**Verified.** `pnpm gate` exit 0 on 2026-10-16: 314 core tests (8 new), every project green, depcruise and site clean. Delegation proven by `packages/core/test/managed-agent.test.ts` — a parent calls `junior`, the child runs, and its report folds back as the observation.

**Unverified / open.** The `examples/vite-app` delegation run named in plan Phase 1 is not done. Child-to-parent event forwarding was dropped from the exit criterion: a tool call has no event channel. S8-S11 remain unstarted.

**Next.** Run a managed agent in `examples/vite-app` to close S7, then start T-35 (S8).

**Blockers.** None. T-14 (publish), T-16 and T-18 still wait on the owner.

**Artifacts.** `packages/core/src/agent/managed-agent.ts`; `packages/core/src/agent/multi-step-agent.ts` (`managedAgents` fold); `packages/core/src/prompts/templates.ts`; `packages/core/test/managed-agent.test.ts`; `docs/01-project.md`; `docs/plans/2026-10-16-post-0.1.0-roadmap-plan.md`.

## 2026-10-16T12:45:00+03:00 — the owner approved the post-0.1.0 roadmap; S7–S11 are in the spec and decision 0018 is accepted

**State.** Pre-release and clean. The roadmap proposed earlier this session is approved: milestones S7 (multi-agent) through S11 (guardrails + structured output) are in the project spec, the platform gaps are named non-goals, and decision 0018 records the boundary. Phase 1 is next.

**Did.** Recorded the owner's approval. `docs/01-project.md` (approval-only) gained the S7–S11 milestone rows, a scope-in bullet, a platform-gaps non-goal, and revision 9 authorising the change. Decision 0018 moved from proposed to accepted and its follow-up closed, with the index row updated. Task T-33 (approve) is done and archived; T-34 (multi-agent) is now live. The roadmap plan moved to approved.

**Verified.** `python scripts/validate_context.py --root .` → 0 errors, exit 0; `python scripts/rotate.py --check` → exit 0.

**Unverified / open.** No phase code is written yet — S7–S11 are approved scope, not delivered work. The competitor capability claims remain the vendors' own framing.

**Next.** Start T-34 (S7): expose a managed agent as a tool and a handoff path, mirrored from upstream, behind the core's tool seam.

**Blockers.** None for S7. T-14 (publish) stays blocked on registry credentials and a public repository; T-16 and T-18 still wait on the owner.

**Artifacts.** `docs/01-project.md` (Milestones, revision 9), `docs/09-decisions/0018-post-0.1.0-scope-boundary.md`, `docs/plans/2026-10-16-post-0.1.0-roadmap-plan.md`, `docs/04-tasks.md` (T-34), `docs/tasks/archive-2026.md` (T-33).

## 2026-10-16T12:30:00+03:00 — the post-0.1.0 roadmap is scoped from a competitor scan and recorded, pending owner approval

**State.** Pre-release; the tree is clean after five fixes landed in the previous session. The owner asked what the port lacks against the frameworks a TypeScript team would otherwise choose, then to capture it as plan, tasks, milestones and memory. The scan is recorded; the roadmap is a draft plan, a proposed decision and one live task row. No code was written this session.

**Did.** Scanned the neighbouring agent frameworks (OpenAI Agents SDK JS, Mastra, Vercel AI SDK, LangGraph/LangChain.js, Google ADK) against the shipped surface and wrote the findings, an 18-row gap table, to `docs/research/2026-10-16-agent-framework-landscape.md`. Drafted a phased roadmap (S7 multi-agent → S11 guardrails + structured output) as `docs/plans/2026-10-16-post-0.1.0-roadmap-plan.md`; proposed decision 0018 drawing the line between the six production gaps it adopts and the platform gaps that stay out; added T-33 (owner approves) live and indexed 0018. Appended two lessons to memory.

**Verified.** `python scripts/validate_context.py --root .` → 0 errors, 15 warnings, exit 0; `python scripts/rotate.py --check` → exit 0.

**Unverified / open.** The roadmap, the S7–S11 milestones and decision 0018 are unapproved. `docs/01-project.md` is approval-only and was not edited, so its milestone table still ends at S6 and S1.5. The competitor capability claims are the vendors' own framing, not executed here.

**Next.** The owner reads the research and the plan, then approves or amends T-33, which moves decision 0018 to accepted and adds S7–S11 to the spec.

**Blockers.** T-33 is blocked on the owner. T-14 (publish) stays blocked on registry credentials and a public repository.

**Artifacts.** `docs/research/2026-10-16-agent-framework-landscape.md`, `docs/plans/2026-10-16-post-0.1.0-roadmap-plan.md`, `docs/09-decisions/0018-post-0.1.0-scope-boundary.md`, `docs/04-tasks.md` (T-33), `docs/memory/general.md`.

## 2026-10-16T00:35:00+03:00 — the UI is verified live; the CLI's dropped environment was the last defect before a release

**State.** The v1 functional scope is done across eleven packages and unpublished. The owner asked whether the browser app works and what comes next. Verified live it does, scripted and against Gemini. The one defect, the CLI passing no environment to the run, is fixed; everything else waits on the owner.

**Did.** Drove `examples/vite-app` with `agent-browser`: scripted mode finished in two steps, a live Gemini task called both `greet` and `add`, a pure-code task returned 720, console clean. Fixed the CLI: `runSmolagent` defaults its injected `env` to an empty map so its tests stay hermetic, and the bin never passed `process.env`, so no provider key reached an adapter; `main()` now takes `env` and forwards it. Added a lint ignore for the vendored agent-skill bundles.

**Verified.** `pnpm gate` exit 0 — 120 files, 818 tests, 11 packages packed, docs site 71 pages. `pnpm vitest run --project cli` PASS 7 files/52 tests; `--project example-vite-app` PASS 2 files/7 tests. Live with `agent-browser`: scripted PASS; live Gemini `add`→42 and `greet`→"Hello, Ada!" PASS; factorial→720 PASS; console error-free.

**Unverified / open.** The first live turn carried no code block and the loop nudged it ("No action found…"); the retry works. The exec-pyodide real-runtime suite flaked once (5000 ms timeout) and passed on re-run. The chat surface renders a fixed `TRANSCRIPT` (`examples/vite-app/src/App.tsx:19`) and its tools are only `greet`/`add`, so a web-search prompt draws a fabricated answer.

**Next.** Take the owner's Phase-2 decisions (T-16, T-18, T-21, T-25), then run `docs/10-runbooks/publish-0.1.0.md`.

**Blockers.** T-14 needs registry credentials and a public repository; T-16, T-18, T-21 and T-25 need owner decisions.

**Artifacts.** `docs/plans/2026-10-16-release-0.1.0-readiness-plan.md`; `packages/cli/src/main.ts`; `examples/vite-app/src/App.tsx`.

## 2026-10-14T22:05:00+03:00 — the live UI's "Failed" was the dev server answering the wasm with HTML

**State.** The owner reported that the browser app marked every run `Failed`, showed only the
first step, and asked whether the fault was the UI or the agent, how many steps are allowed,
whether the page had ever been tested live, and whether a CLI could replace it.

**Did.** Root-caused it to the example's dev wiring — not the agent, not the React layer. The
QuickJS variant finds its engine with `new URL("emscripten-module.wasm", import.meta.url)`;
Vite's dependency pre-bundle relocated that module into `node_modules/.vite/deps`, so the URL
named a file that does not exist and the dev server answered it with `index.html`. Added
`optimizeDeps.exclude` for the variant to `examples/vite-app/vite.config.ts`, pinned it with a
case in `test/resolution.test.ts`, and documented it in the example README and the memory shard.

**Verified.** Driven with `agent-browser` against the running dev server: scripted mode reads
`Finished`, 2 steps, `greet:ok`; a live Gemini task — "Compute 15 * 4 and log it. Then, in a
second step, answer with twice that value." — reads `Finished`, 2 steps, with both programs and
`final_answer(120)`; the console carries no error. `vite preview` over the built app reads
`Finished`, 2 steps. `pnpm gate` exit 0.

**Unverified / open.** The CLI has no Gemini `--model-type`; `--model-type OpenAIModel
--api-base .../v1beta/openai` is the only route and is unverified. The default budget is 20
steps (`packages/core/src/agent/multi-step-agent.ts:95`) and the page exposes no control for it.

**Next.** Verify the CLI's OpenAI-compatible route against Gemini, then decide whether the CLI
gains a native Gemini type.

**Blockers.** Unchanged: T-14 needs registry credentials; T-16, T-18, T-21 and T-25 need owner
decisions.

**Artifacts.** `examples/vite-app/vite.config.ts`;
`examples/vite-app/test/resolution.test.ts`; `docs/memory/general.md`.

## 2026-10-14T18:52:00+03:00 — the audit finds one real defect, and the pre-publish pass closes it

**State.** The owner asked whether the project works and every feature is done and
tested before publishing. An audit of 107 test files and 771 tests, and a triage
of its 17 design gaps, found one defect blocking a coherent 0.1.0 on the QuickJS
and Node path: `getServerSnapshot` was missing, so React handed
`useSyncExternalStore` the live snapshot and a server render threw. Every other
gap is superseded by a plan or a decision, deferred, or was never a promise.

**Did.** Implemented the server snapshot in core and passed it as the hook's third
argument in react, with a server-render test that fails without it. Wrote the
missing facade README, an examples guide and a root README that doubles as the
site index, and added four runnable examples as vitest projects. Extended the pack
smoke to run a real agent from the tarballs. Made the facade's QuickJS engine
peers optional, as its own plan specifies, and repaired the root vitest projects
glob, which `examples/README.md` had broken.

**Verified.** `pnpm gate` exit 0 at 119 test files and 809 tests, 281 modules and
718 dependencies cruised, eleven packages packed and installed, the run printing
`pack-smoke run OK: Hello, world!`, site at 70 pages. Core is 30 files and 299
tests, react 11 and 48; both new tests fail when the snapshot is returned live.
`pnpm install --frozen-lockfile` exits 0; the validator reports `new: []`.

**Unverified / open.** The remaining audit findings are recorded as T-28 to T-30
rather than fixed: the snapshot cannot feed `ChatSurface`, `agent.on` takes one
argument where the design sketches two, and `code.delta` is never emitted.

**Next.** Commit, push, then watch `CI` on the revision.

**Blockers.** T-14 needs registry credentials; T-16, T-18, T-21 and T-25 need
owner decisions.

**Artifacts.** `packages/core/src/session/agent-session.ts`;
`packages/react/test/server-render.test.tsx`; `packages/smolagents-ts/README.md`;
`vitest.config.ts`.

## 2026-10-14T15:40:00+03:00 — probe C is measured, and the close of T-13 is verified

**State.** T-13's last two gaps are filled and the numbers in the entry below are
superseded. The styled package's suite is now 5 files and 22 tests, because Task
6's probe test landed; the full gate exits 0 at 113 test files and 796 tests, 279
modules and 712 dependencies cruised, eleven packages packed and installed, and
the site at 70 pages, one more than before because this session added a report.

**Did.** Drove the example's production build in headless Edge over the DevTools
Protocol by keyboard alone, and read its accessibility tree. Wrote the report and
pasted the measured results into the plan. Added the probe test that pins the
sheet's shape: five tokens, each reading an input name that is not its own, and
every selector scoped to a class this package owns. Fixed two things the harness's
own scratch directory caused — the linter linted it, and the pack walker crashed
on a browser profile it found there — so `.dsh/` is now ignored by both, on the
precedent `.superpowers/` already set.

**Verified.** `pnpm gate` exit 0 with the counts above; `--project react-ui` 5
files and 22 tests; the validator 0 errors, 0 warnings, 14 baselined, `new: []`.
In the browser both styled wrappers report `role: none` and `ignored: true`, so
they add nothing to the accessibility tree at all; the live cancel button is a tab
stop and the disabled composer is skipped.

**Unverified / open.** No screen reader was run — the accessibility tree is the
browser's own computation. The plan's four open questions are still the owner's.

**Next.** Take the owner's decision batch.

**Blockers.** Unchanged: T-14 needs registry credentials, and T-16, T-18, T-19,
T-21 and T-25 each wait on a decision rather than on work.

**Artifacts.** `docs/reports/2026-10-14-t13-probe-c-keyboard.md`;
`packages/react-ui/test/stylesheet.probe.test.ts`;
`docs/plans/2026-10-14-t13-l4-l5-plan.md`.

## 2026-10-14T15:35:00+03:00 — the gate was green while CI was red

**State.** The gate exits 0 locally at 114 test files and 800 tests — and it was
green locally while CI was red. Both commits this session failed the `CI`
workflow at `pnpm typecheck`: `examples/vite-app` could not resolve
`@smolagents-ts/react-ui`, because the example's compiler `paths` mapped every
workspace package to source except that one, and the workflow typechecks before it
builds. The `context` and `Pages` workflows passed throughout.

**Did.** Added the missing entry, then brought the example's `paths` in line with
its two alias configs: a mapped source file imports its siblings by scoped name, so
`@smolagents-ts/react` was missing as well. Pinned all three resolver configs to
each other with `examples/vite-app/test/resolution.test.ts`. Closed the owner's
decision batch: items 8 and 9 are implemented, and 10 to 13 were already answered
by decisions 0014 and 0010 and by T-20. Item 9's premise was stale — streamed usage
shipped at 10:03 in `2ac32fe` — and the live defect was that OpenAI sends
`"usage": null` on every non-final chunk and the adapter threw on it.

**Verified.** `pnpm gate` exit 0 at the counts above. With all twelve `dist/`
directories moved away, `pnpm typecheck` exits 0; that is CI's own condition, and
it is the check that catches this class.

**Unverified / open.** The new guard reads the three configs as text and compares
their coverage; it does not check that an alias points at the right package.
`gemini.ts` has the same null-shape the models fix closed and was left alone.

**Next.** Push, then watch `CI` on the pushed commit, because the local gate
cannot see this defect.

**Blockers.** T-14 needs registry credentials; T-16, T-18, T-21 and T-25 need
decisions; T-19 and T-24 are deferred.

**Artifacts.** `examples/vite-app/test/resolution.test.ts`;
`examples/vite-app/tsconfig.json`; `packages/exec-remote/src/sandbox.ts`;
`packages/models/src/openai-compatible.ts`; `docs/memory/general.md`.

## 2026-10-14T14:40:00+03:00 — the remote executors land as the tenth package

**State.** T-13's fifth module is delivered: `@smolagents-ts/exec-remote` is the tenth
published package and its suite is 11 files and 57 tests. The full gate exits 0 — 106
test files, 746 tests, 262 modules and 650 dependencies cruised, publint clean on ten
packages, the site at 69 pages. The docs site landed earlier, so T-13 has L4/L5 left.

**Did.** Built the package: a `RemoteSandbox` seam with three backends, a host-owned
frame protocol over the child's stdio for the process path, the Jupyter stdin channel for
Docker, and E2B refusing the round trip by name. Added the scoped entry, the component
rule, the router row, the attribution rows, the changeset and the runbook with its check
script. Fixed a defect the live run exposed: the executor's host-error mapping dropped the
`cause` each backend attaches, so a missing daemon reported only that the sandbox could
not start; it now walks a bounded cause chain, with a test. Filed decision 0017 and T-25.

**Verified.** `pnpm gate` exit 0; the package suite 11 files and 57 tests; the live
process check five ok in 334 ms; the validator `new: []`, 14 baselined, 0 errors. Both
live Docker and E2B paths were attempted and failed, for want of a daemon and a
credential.

**Unverified / open.** Both live paths are unexecuted and the runbook says so; the Docker
round trip is exercised only against a fake kernel; decision 0017 is not yet the owner's;
the gate now needs Python on `PATH`, which no manifest declares.

**Next.** Build L4/L5 per its filed plan, starting with the first three tasks. `react-ui`
is an eleventh package, and the workspace may not grow one until this commit lands.

**Blockers.** None. T-14, T-16, T-18, T-19, T-21 and T-25 stay owner-gated.

**Artifacts.** `docs/plans/2026-10-14-t13-remote-executors-plan.md`,
`docs/10-runbooks/exec-remote-live-backends.md`, `docs/09-decisions/0017-release-age-quarantine.md`.

## 2026-10-14T14:05:00+03:00 — the Pyodide executor lands, and the remote executors are planned

**State.** T-13's fourth module is delivered: `@smolagents-ts/exec-pyodide` is the
ninth package, its suite is 9 files and 55 tests, and the full gate exits 0 (95
files, 689 tests, 227 modules and 566 dependencies cruised, publint clean on nine
packages, the site at 65 pages). Task 5's plan is filed; exec-remote is next, then
L4/L5.

**Did.** Built the package: an injectable loader, one runtime per run, a Python
prelude with a `BaseException` answer signal, a JSON tool bridge, the import
allow-list, batched stream capture, and a deadline race that poisons the runtime
when a stop wins. Filed decision 0016 (in-process, fidelity not security) and T-24
(the worker interrupt path). Added the scoped entry, the component rule, the router
row, the attribution row, the browser-probe runbook and the measured results, and
wrote the remote-executor plan on the client reconnaissance.

**Verified.** `pnpm gate` exit 0 on this tree; probe A measured a guest awaiting a
host tool settled by a real timer, so `asyncToolCalls` is true; probe B measured a
2,912 ms browser cold start and a 29,375 B page bundle with the runtime external;
probe C confirmed the pack smoke reaches no registry for `pyodide`; the validator
reports `new: []`, 0 errors and 0 warnings.

**Unverified / open.** No live remote backend was exercised and no injected double
exists yet; the cold start is one headless Chrome against one CDN.
`timers` stays false: nothing on the host can interrupt a synchronous guest loop.

**Next.** Execute `docs/plans/2026-10-14-t13-remote-executors-plan.md`: the process
backend, then Docker, then E2B.

**Blockers.** T-14 awaits registry credentials; T-16, T-18 and T-21 await owner
decisions.

**Artifacts.** `packages/exec-pyodide/src/executor.ts`,
`docs/09-decisions/0016-pyodide-in-process-and-fidelity.md`,
`docs/plans/2026-10-14-t13-remote-executors-plan.md`,
`docs/10-runbooks/exec-pyodide-browser-probe.md`.

## 2026-10-14T15:00:00+03:00 — L4 and L5 land, and T-13 closes

**State.** T-13's last module is delivered, so every module S6's design row names
is present and the row is `done`. L4 ships inside `@smolagents-ts/react` as the
two patterns that compose the primitives — `RunInspector` and `ChatSurface` —
and L5 as the eleventh package, `@smolagents-ts/react-ui`, a styled layer of
four wrappers over both plus one stylesheet a consumer copies and then owns. The
full gate exits 0: 112 test files and 793 tests, 278 modules and 708 dependencies
cruised, publint clean on eleven packages, pack-smoke installing and importing
eleven packages, the site at 69 pages.

**Did.** Added the two patterns to the react barrel, taking its pinned surface
from ten names to twelve. Built the styled package: one wrapper file per part of
the tree, each rendering a single owned `smol-` element around the component it
composes and authoring no accessibility of its own, plus a 140-line sheet whose
five tokens read distinct input names because a token referring to itself is
invalid rather than a fallback. Registered the component — router row, scoped
entry and rule file, which the pack requires in one change — and corrected the
react entry, which still recorded ten runtime names, an 8-file suite and the
claim that every element carries a class name; that last is true of the
primitives and false of the patterns. The example page now renders the styled
layer, so the copy-in path is exercised in a browser. Closed the exec-remote
review's fifteen findings across two commits. Recorded one lesson: the same
resolver-config omission landed twice, in a package's test tsconfig and in the
example's vitest config.

**Verified.** `pnpm gate` exit 0 with the counts above; `pnpm vitest run
--project react` 10 files and 46 tests; `--project react-ui` 4 files and 19
tests; `--project example-vite-app` 3 tests; the validator 0 errors, 0 warnings,
15 baselined, `new: []`. The copy-in claim was measured in a real browser rather
than jsdom: with no override the token resolves to `#ffffff`, and a consumer
sheet setting `--smol-surface` afterwards wins by source order. The two resolver
gaps were each proven by moving the dependency's `dist/` away and re-running,
which is the check that catches them, because CI tests before it builds.

**Unverified / open.** The keyboard drive of the example in a real browser is
still running as this entry is written. The L4/L5 plan's four open questions are
the owner's: whether the styled layer ships a dark theme, whether the corpus
grows a tool scenario, whether core exposes its step list publicly, and how the
five internal packages are described. No live provider call was made this
session.

**Next.** Take the owner's decision batch: T-14's publish, the T-16 and T-18
investigations, T-19, T-21, T-25, and the four plan questions above.

**Blockers.** T-14 needs registry credentials and stays the owner's. T-16, T-18,
T-19, T-21 and T-25 each wait on an owner decision, not on work.

**Artifacts.** `packages/react-ui/src/index.ts`; `packages/react-ui/src/styles.css`;
`packages/react/src/run-inspector.tsx`; `packages/react/src/chat-surface.tsx`;
`examples/vite-app/src/App.tsx`; `rules/components/react-ui.md`;
`docs/plans/2026-10-14-t13-l4-l5-plan.md`.

## 2026-10-14T12:25:00+03:00 — the MCP client lands, live-checked, and Pyodide is measured

**State.** T-13's third module is delivered: `@smolagents-ts/mcp` builds, typechecks,
lints and cruises clean, its suite is 9 files and 106 tests, and the full gate exits 0
(86 files, 634 tests, 205 modules and 517 dependencies cruised, publint clean on eight
packages). The live check passed against
`@modelcontextprotocol/server-everything@1.0.0`: the root entry refused a stdio
parameter, the client negotiated `2025-11-25`, listed 13 tools and answered the echo
call. Task 4's reconnaissance is filed: Pyodide 314.0.7 installs 13.24 MiB, loads in
about two seconds in Node, has no teardown API, and can be interrupted only from a
worker.

**Did.** Reviewed the delegated package, then fixed what the live check exposed: a
transport error or close now settles everything in flight on its connection and the
connection remembers why, so a spawn that fails reports in milliseconds instead of
leaving the process to exit on an unsettled top-level await. Corrected the runbook:
Windows cannot spawn `npx` (ENOENT) or `npx.cmd` (EINVAL), so it installs the pinned
server and spawns `process.execPath` with its entry. Wrote the reconnaissance, two
memory lessons, the plan's measured results, the T-13 row and this entry.

**Verified.** PASS — `pnpm gate` exit 0 on the tree. PASS — the live check's four lines
and exit 0. PASS — the validator `new: []`, 14 baselined, 0 errors, 0 warnings, and
`rotate.py --check` exit 0.

**Unverified / open.** No browser loaded Pyodide; the reconnaissance names the
unmeasured numbers. The package is unpublished (T-14).

**Next.** Write Task 4's plan for `exec-pyodide` from the reconnaissance, then build it.

**Blockers.** T-14 waits on registry credentials; T-16, T-18 and T-21 on the owner.

**Artifacts.** `packages/mcp/`, `docs/10-runbooks/mcp-live-check.md`,
`docs/research/2026-10-14-pyodide-recon.md`.

## 2026-10-14T11:45:00+03:00 — the docs site is live, and T-20 retires the parity cast

**State.** The pushed revision is green everywhere, and the site answers at
https://ahmadmhmdsy.github.io/smolagents-ts/ : the numbered documents render with a sidebar,
decision 0014 has its own page, and the browser example is served under `example/` with its
assets. T-20 is done: `MultiStepAgent.steps` is public, so the parity suite reads the loop's
typed steps with no cast, and the failed-run case is covered.

**Did.** Committed the alias fix (`3ac484e`), the docs site with the records (`699e3b7`) and
the dropped test tsconfig (`11d774d`); the entry above called the deployment unverified, and
the fetch below supersedes that line. Then exposed `steps` on the loop, replaced the parity
test's cast, added the failed-run assertion, closed T-20, and wrote the deployment lesson.

**Verified.** PASS — `pnpm gate` exit 0 on a tree with every `dist/` deleted, and `pnpm test`
alone exits 0 there, which is what the two CI-only failures were about. PASS — the CI, Pages
and context workflows are all `success` on `11d774d`. PASS — the site root, the decision page
and the example each answer 200. PASS — the core suite is 30 files and 297 tests, exit 0.

**Unverified / open.** No browser drove the deployed example: a 200 and a relative asset path
are not a rendered page. Nothing is published to npm.

**Next.** Task 3 of the v1.5 plan: write the MCP client's plan, then build it.

**Blockers.** T-14 waits on registry credentials; T-16, T-18 and T-21 wait on the owner.

**Artifacts.** `packages/core/src/agent/multi-step-agent.ts`, `apps/docs-site/`,
`docs/plans/2026-10-14-s1.5-parity-harness-plan.md`.
<!-- rotate:end -->

Rotated entries: `docs/handoff/archive-2026.md`. Rotation moves; it never deletes.

## 2026-10-14T11:35:00+03:00 — the docs site lands, and two CI-only defects are fixed

**State.** T-13's second module is delivered: `apps/docs-site` renders `README.md` and
every `docs/**/*.md` into `apps/docs-site/site/`, copies the browser example's build
beside them, published by `.github/workflows/pages.yml`. T-22 is closed: decision
0014 keeps the five internal packages implementation, and each gained a signpost README.
CI was red on two defects no local run could see, and both are fixed. MCP, `exec-pyodide`, the remote executors and L4/L5 remain.

**Did.** Delegated Task 2 to a subagent and reviewed it: ten modules, four test files and
22 tests, the Pages workflow, the router row, `rules/components/docs-site.md`, the
`site:build` stage, and the ESLint ignore the built tree needed. Fixed the two CI
failures: the facade's test project and both examples' configs never aliased the internal
sources, so the test stage resolved a `dist/` a fresh checkout lacks; and
`pnpm -r --filter ./packages/*` died on bash, which expands the glob before pnpm sees it.
Wrote decision 0014 and the five READMEs, closed T-22, filed T-23, and added two lessons.

**Verified.** PASS — a clean-tree run with every `dist/` deleted: `pnpm test` and the
full `pnpm gate` exit 0. PASS — the alias is load-bearing: a config pointing it at a
missing path fails to resolve, and the real one passes. PASS — the validator reports
`new: []`, 14 baselined, 0 errors, 0 warnings; `rotate.py --check` exits 0.

**Unverified / open.** The Pages deployment has not run: the site's evidence is its own
suite and a built tree, not a fetched page. No frozen-lockfile install was made, and
nothing is published.

**Next.** Task 3 of the v1.5 plan: write the MCP client package's plan, then build it.

**Blockers.** T-14 waits on registry credentials; T-16, T-18 and T-21 wait on the owner.

**Artifacts.** `apps/docs-site/`, `docs/09-decisions/0014-internal-packages-stay-implementation.md`,
`docs/plans/2026-10-14-v1.5-modules-plan.md`.

## 2026-10-14T10:45:00+03:00 — the first v1.5 module lands and the browser example runs

**State.** T-13's first module is delivered: `@smolagents-ts/cli`, a seventh workspace
package with a `smolagent` bin, upstream's flags and factories, and no third-party
dependency. T-12 is done: `examples/vite-app` runs the React layer over a real QuickJS
executor in a browser tab, and the engine bundles as a WASM asset, retiring the plan's
fallback. Decision 0012 fixes the host: the example is a Vite SPA and the docs site
publishes its build beside the documents. MCP, `exec-pyodide`, the remote executors and
L4/L5 remain.

**Did.** Wrote decision 0012 and the T-12 plan; built `examples/vite-app` (twelve files,
two tests) and wired it into the workspace; added the README's browser section. Delegated
T-13's CLI to a subagent and reviewed it: twelve modules, six test files and 49 tests in
`packages/cli/`, its scoped entry and component rule, the router row, the pack smoke's
seventh package, and `.changeset/v1-5-cli-package.md`. Closed T-12 and recorded results in
both plans.

**Verified.** PASS — `pnpm vitest run --project example-vite-app`: one file, two tests,
exit 0. PASS — `pnpm --filter example-vite-app run build`: 179 modules, exit 0, the engine
emitted as a 503.13 kB `.wasm` asset. PASS — `pnpm vitest run --project cli`: six files, 49
tests, exit 0. PASS — the validator reports `new: []`, 14 baselined, 0 errors, 0 warnings.

**Unverified / open.** No browser was driven: the example's evidence is a jsdom test and a
production build, not a clicked page. The CLI sits outside the fixed group at 0.0.0, so its
`minor` changeset cuts 0.1.0 alone. Nothing is published.

**Next.** Task 2 of the v1.5 plan: the docs site that renders the documents and publishes
the example's build.

**Blockers.** T-14 waits on registry credentials; T-16, T-18 to T-22 wait on the owner.

**Artifacts.** `docs/09-decisions/0012-web-surface-host.md`,
`docs/plans/2026-10-14-v1.5-modules-plan.md`, `examples/vite-app/`, `packages/cli/`.

## 2026-10-14T03:20:00+03:00 — the v1 roadmap is closed: S3, S4, S5, S6's v1 share and S1.5 are reached

**State.** Every v1 milestone the design record names is reached. S3, S4 and S5 read `done`;
S1.5 reads `done` (entry above); S6 reads `in_progress` because its design row also names the
v1.5 modules — the six packages' publish shape, the facade, the tarball smoke and 0.1.0 are
delivered, and T-13 owns the rest. Nothing is published, and no owner row was closed for the owner.

**Did.** Executed `docs/plans/2026-10-14-s6-distribution-plan.md` (`aa0589a`) task by task:
publish metadata and the licence copy (`e04733d`), the facade (`cba0db4`), its component record
(`13fa0f6`), pack-smoke coverage (`95e2b4c`), the changesets release (`a27bee1`), the runnable
Node example (`191fb1c`), the README sections (`78cc03f`), per-changelog notes (`3484794`), and
the records with decision 0006 (`49bd15d`). Then delegated S1.5 and reviewed it commit by commit.

**Verified.** PASS — `pnpm gate` exit 0 on this revision (`.superpowers/gate-verify.txt`): 66
files and 453 tests, depcruise 158 modules and 395 dependencies with no violations, six publint
"All good!", `ci:check OK`, `pack-smoke OK: 6 packages`. PASS — the validator reports `new: []`,
14 baselined, 0 errors, 0 warnings; `rotate.py --check` exits 0; the tree is clean.

**Unverified / open.** No publish was attempted: T-14 waits on registry credentials and a
repository URL this tree has none of. S1.5's two measured divergences are open owner decisions.

**Next.** The owner answers T-5, T-10, T-12, T-14, T-16 and T-18, or picks the first T-13 module.

**Blockers.** T-5, T-10, T-12, T-13, T-14, T-16 and T-18 wait on the owner.

**Artifacts.** `docs/01-project.md:118`, `docs/plans/2026-10-14-s6-distribution-plan.md`,
`docs/09-decisions/0006-distribution-shape.md`, `packages/smolagents-ts/`.

## 2026-10-14T03:10:32+03:00 — S1.5 is complete: the parity harness compares our loop with upstream

**State.** A differential harness now holds this loop against the release it is derived from.
Five scenarios replay through both sides: the Python leg records upstream 1.14.0 on Python
3.13.7 into committed traces, and `pnpm gate` replays the same corpus through our `CodeAgent`
offline. It measured two real divergences, both owner-gated. S6 is unchanged: T-13 and T-14
still wait on the owner.

**Did.** Executed `docs/plans/2026-10-14-s1.5-parity-harness-plan.md`'s seven tasks: the plan
(`cf2fcf8`); the shared corpus (`f73957b`); the recorder and its five recordings (`9540402`);
the differential suite, plus the corpus corrections its first measurement forced (`2ad7d8f`);
a guard refusing a scenario that declares tools (`c9f21fe`); the re-recording runbook
(`792fbec`); the decision record (`8053e62`); and this record.

**Verified.** PASS — `pnpm gate` exit 0 (`.superpowers/gate-s1.5.txt`): 66 files and 453
tests, depcruise 158 modules and 395 dependencies with no violations, six "All good!" from
publint, `ci:check OK`, `pack-smoke OK: 6 packages`. PASS — the core suite alone: 30 files and
296 tests, exit 0, six of them the parity cases. PASS — the validator reports `new: 0`, 0
errors, 0 warnings; `rotate.py --check` exits 0.

**Unverified / open.** The Python leg is not in CI, so nothing detects upstream drifting
between two recordings; re-recording is a runbook procedure. Our scripted executor returns the
corpus's observation rather than computing it, so executor semantics stay with S4's tests.

**Next.** The owner decides T-16 (planning cadence) and T-18 (max-steps ending); otherwise
choose the first T-13 module.

**Blockers.** T-13, T-14, T-16 and T-18 wait on the owner.

**Artifacts.** `docs/plans/2026-10-14-s1.5-parity-harness-plan.md`,
`docs/10-runbooks/record-parity-traces.md`, `docs/09-decisions/0007-parity-harness-scope.md`,
`packages/core/test/parity.test.ts`.

## 2026-10-14T02:45:00+03:00 — S6 is complete: the six packages are publishable

**State.** The project is installable: six packages at 0.1.0, a `smolagents-ts`
facade that re-exports the five internal ones, tarballs that install and import,
and a runnable Node example. S5 was complete before this session. The CLI, MCP,
the remote executors, `exec-pyodide`, the docs site and L4/L5 are T-13's, and
nothing has been published.

**Did.** Executed `docs/plans/2026-10-14-s6-distribution-plan.md`'s eight tasks:
registry metadata and a licence copier for the five packages (`e04733d`); the
facade under `packages/smolagents-ts/**` (`cba0db4`); its component registration
(`13fa0f6`); the pack smoke over its subpaths (`95e2b4c`); the fixed group and
0.1.0 (`a27bee1`, `3484794`); `examples/node-script` (`191fb1c`); the README's
install and quick-start sections (`78cc03f`); and this record.

**Verified.** PASS — `pnpm gate` exit 0 (`.superpowers/gate-s6.txt`): 65 files and
447 tests, depcruise 157 modules and 388 dependencies with no violations, six
"All good!" from publint, `ci:check OK`, `pack-smoke OK: 6 packages`. PASS — the
context validator against the baseline reports no new finding, 0 errors, 0
warnings. PASS — `pnpm example:node` prints `Hello, world!`.

**Unverified / open.** The publish itself: no registry credentials and no
repository URL, so no manifest names one (T-14). The React example waits on
T-13's host choice (T-12). Rotation refuses an entry over its per-entry cap, so
the two oldest entries moved to `docs/handoff/archive-2026.md` by hand; T-10
tracks the over-cap S2 entry there.

**Next.** Choose the first module in T-13 and write its plan.

**Blockers.** T-13 and T-14 wait on the owner.

**Artifacts.** `docs/plans/2026-10-14-s6-distribution-plan.md`,
`docs/09-decisions/0006-distribution-shape.md`, `packages/smolagents-ts/AGENTS.md`.

## 2026-10-14T02:31:12+03:00 — S5 is complete: the React layer renders a run

**State.** `@smolagents-ts/react` exports four hooks and two compound primitives over
`AgentSession`, and the core's snapshot carries a `planning` lane. S5 is done; the runnable
example its definition also names is T-12, gated on S6's docs site. S6 and S1.5 have no plan.

**Did.** Executed the nine tasks of `docs/plans/2026-10-14-s5-react-layer-plan.md` in ten
commits (`c0d3690`..`cc7daa8`, then this record): the toolchain, `useAgentSession`,
`useAgentRun`, `useAgentEvent`, the core planning lane, `AgentRun` and `AgentStep` with
three leaf primitives, the composition and accessibility tests, and the pinned barrel. Four
findings the plan did not name, and decision 0005's three divergences from design section 10,
are in the plan's Measured results and the memory shard.

**Verified.** `pnpm gate` exit 0 — `.superpowers/gate-s5.txt`: 63 files and 444 tests, lint,
depcruise at 149 modules and 379 dependencies with no violations, build, publint, attw,
`ci:check OK`, `pack-smoke OK: 5 packages`. The react project alone is 8 files and 35 tests,
the core 29 and 290.

**Unverified / open.** No example app, no live model call, and no released artifact: the
package stays private, so its changeset line is inert until S6 picks a version line.

**Next.** Plan S6 (distribution), leaving the publish itself as the owner's gate.

**Blockers.** T-5, T-10 and T-12 stay with the owner.

**Artifacts.** `packages/react/AGENTS.md`, `docs/09-decisions/0005-react-layer-surface.md`.

## 2026-10-14T01:22:29+03:00 — S4 is complete: agent code runs in QuickJS

**State.** `@smolagents-ts/exec-quickjs` exports `QuickJSExecutor`, and `CodeAgent` now
releases its executor when a run ends. S4 is done; S5 (the React layer) has no plan yet.

**Did.** Executed the seven tasks of `docs/plans/2026-10-14-s4-quickjs-executor-plan.md`
in six commits (`e3c1d5d`..`05c24a4`): the guest program, the executor over one synchronous
QuickJS-WASM realm, the end-to-end tests under a real `CodeAgent`, the core release hook,
the barrel with a pinned surface test, and this record. Four findings the plan did not
name, each recorded in its Notes: a failed step's observation now carries the error text;
a platform with no usable WASM binary fails with a typed error, per
`rules/components/exec-quickjs.md`; the prelude declares with `var` and captures a step's
declarations in an epilogue; and a dropped stream iterator releases nothing.

**Verified.** `pnpm gate` exit 0 on the final tree — `.superpowers/gate-s4.txt`. The
exec-quickjs suite is six files and twenty-nine tests, the core suite 28 files and 288
tests; the validator reports `new: 0` with 0 errors and 0 warnings against the baseline,
and `rotate.py --check` exits 0.

**Unverified / open.** No live model call: the loop ran on `MockModel` and the golden
transcript. `capabilities.cpuTimeLimitMs` is deliberately absent, since the only budget is
the caller's `timeoutMs`. A consumer that abandons `agent.stream()` without `return()`
keeps the guest alive until it calls `dispose()` — measured, not assumed.

**Next.** Write and execute the S5 plan: the React layer's hooks and headless primitives.

**Blockers.** T-5 (the pruning-walker decision is still proposed) and T-10 (a past handoff
entry is over the pack's per-entry cap) stay with the owner.

**Artifacts.** `packages/exec-quickjs/src/executor.ts`, `packages/exec-quickjs/AGENTS.md`,
`docs/plans/2026-10-14-s4-quickjs-executor-plan.md`, `.changeset/s4-exec-quickjs.md`.

## 2026-10-14T00:29:15+03:00 — S3 is complete: the tool ecosystem ships

**State.** `@smolagents-ts/tools` exports `ToolCollection`, `htmlToText`, `userInputTool`,
`duckDuckGoSearchTool` and `visitWebpageTool` beside `VERSION`, and depends on the core
for `Tool` and `ToolContext`. S3 is done; S4 has no plan yet.

**Did.** Executed the seven tasks of `docs/plans/2026-10-14-s3-tool-system-plan.md`, one
commit each: the collection over the core registry, the HTML helper, the three default
tools with fixtures, the barrel with a pinned surface test, and this record. Two changes
the plan did not name: the tools project aliases core to its source in `vitest.config.ts`
and widens `rootDir` in `tsconfig.test.json`, because it now typechecks core's files.

**Verified.** `pnpm gate` exit 0 on the final tree, `ci:check` OK and five packages
installed and imported from tarballs; the tools suite seven files and twenty-eight tests,
`typecheck` and `build` exit 0; the validator reports no new findings with zero errors
and zero warnings; `rotate.py --check` exits 0.

**Unverified / open.** No default tool has run against the live endpoint or a real page:
every fixture is hand-shaped from documentation. Search reads the Instant Answer JSON
rather than scraping results, so it returns a summary and related topics where upstream
returns ranked links — a divergence recorded in the plan and the tool's description. One
older inline entry is over the pack's per-entry cap, so `rotate.py --apply` aborts;
T-10 holds that for the owner.

**Next.** Write and execute the S4 plan: the `CodeExecutor` implementations,
`exec-quickjs`, final-answer bridging and async tool-call bridging.

**Blockers.** None for S4; T-5 stays with the owner.

**Artifacts.** `packages/tools/`, `packages/tools/AGENTS.md`,
`docs/plans/2026-10-14-s3-tool-system-plan.md`, `docs/tasks/archive-2026.md`.

## 2026-10-14T00:09:45+03:00 — S2 is complete: three adapters ship and the model layer closes

**State.** `@smolagents-ts/models` exports five adapters — `OpenAICompatibleModel`,
`AnthropicModel`, `GeminiModel`, `HuggingFaceModel` and `CustomModel` — so all four
tier-1 providers of S2 exist and `docs/01-project.md` marks S2 done. Every adapter
reaches the network through an injected fetch, and neither the tests nor an import
needs a key.

**Did.** Executed the eight tasks of
`docs/plans/2026-10-13-s2b-anthropic-gemini-huggingface-plan.md` in seven commits
(`8424350`..`bda2663`), plus the unused import the gate's lint step found (`99282a2`),
plus this record: the Anthropic Messages adapter with its `system` field,
`tool_use`/`tool_result` blocks and named-event stream; the Gemini
`generateContent` adapter and its `alt=sse` stream; the HuggingFace router as a
subclass of the OpenAI adapter that asks for streamed usage; the barrel with its
pinned surface; and an end-to-end test that drives the Anthropic adapter through a
real `ToolCallingAgent`. T-7 moved to `docs/tasks/archive-2026.md`,
`packages/models/AGENTS.md` now names the adapters and the measured count, and five
lessons went to `docs/memory/general.md`.

**Verified.** `pnpm gate` exit 0 — `.superpowers/gate-s2b.txt`: 44 files and 351
tests, lint, depcruise at 105 modules and 243 dependencies with no violations,
build, publint, attw, `ci:check OK`, and `pack-smoke OK: 5 packages installed and
imported from tarballs`. The models project alone is 13 files and 62 tests. The
validator reports `new: 0` with 0 errors and 0 warnings, and `rotate.py --check`
exits 0.

**Unverified / open.** No live provider call was made for any of the three adapters;
every fixture is hand-shaped from published documentation, so each wire format is
faithful to its document rather than to an endpoint exercised today. Gemini's
JSON-array stream form is deliberately unread and its adapter pins `alt=sse`. The
`supports`/`capabilities` drift in the design record is still an owner decision, and
nothing in this milestone touched `packages/core`.

**Next.** S3 (the tool system), or the release work S2 leaves open — package subpaths
and the changeset merge — whichever the owner picks.

**Blockers.** T-5 waits on the owner:
`docs/09-decisions/0003-pruning-surface-walker.md` is proposed, not accepted.

**Artifacts.** `packages/models/src/anthropic.ts`, `packages/models/src/gemini.ts`,
`packages/models/src/huggingface.ts`, `.changeset/s2b-model-adapters.md`,
`docs/plans/2026-10-13-s2b-anthropic-gemini-huggingface-plan.md`.

## 2026-10-13T20:40:53+03:00 — main is the S2a state; the branch is gone

**State.** The work sits on `main` at `79a4f9c` and `context-pack-adoption` is deleted, so the
next session starts from the default branch with nothing left to integrate.

**Did.** Fast-forwarded `main` from `e4e4b5a` to `79a4f9c` — twelve commits: the pack
adoption, the S2a plan, and the S2a implementation — then removed the merged branch.

**Verified.** `pnpm test` on `main`: 38 files and 319 tests, exit code 0, on the tree the gate
already passed. Working tree clean. T-7 moved to in_progress.

**Unverified / open.** Unchanged from the entry below: no live provider call, the
`supports`/`capabilities` drift still open, T-5 still with the owner, S2b unplanned.

**Next.** Write the S2b plan for the Anthropic, Gemini and HuggingFace adapters (T-7).

**Blockers.** T-5 waits on the owner; `docs/09-decisions/0003-pruning-surface-walker.md` is
proposed, not accepted.

**Artifacts.** `docs/04-tasks.md`, `git log --oneline -1`.

## 2026-10-13T20:54:22+03:00 — the S2b plan is written; execution is the next step

**State.** `main` is at `964c702` plus this entry. S2a is merged and its branch is gone;
S2b is planned but not executed, so `docs/04-tasks.md` still shows T-7 in progress.

**Did.** Wrote `docs/plans/2026-10-13-s2b-anthropic-gemini-huggingface-plan.md`: eight
tasks for the Anthropic, Gemini and HuggingFace adapters, each with its files, steps, a
red/green command and a commit. Also corrected the S2a fixture comment that called a
hand-shaped completion a recording.

**Verified.** The validator reports `new: 0` with no errors and no warnings;
`rotate.py --check` exits 0; the plan carries the `Contract` heading a new `docs/` file
needs.

**Unverified / open.** No adapter from this plan exists yet, and the Anthropic and Gemini
wire facts come from published documentation rather than from a call this project made.

**Next.** Execute the plan task by task, starting with the Anthropic adapter.

**Blockers.** T-5 still waits on the owner.

**Artifacts.** `docs/plans/2026-10-13-s2b-anthropic-gemini-huggingface-plan.md`,
`.superpowers/validate-s2b-plan.json`.

## 2026-10-13T20:09:21+03:00 — S2a landed: the seam is closed and one real adapter ships

**State.** `@smolagents-ts/models` holds a working provider adapter, and the core loop
passes tool schemas while keeping streamed tool calls and usage. A caller can run a
`ToolCallingAgent` against OpenAI or any endpoint that copies its wire format, in Node or in
a browser tab, because the adapter reaches the network through an injected fetch and imports
no Node builtin. Anthropic, Gemini and HuggingFace are unbuilt, so the model layer is partial
by design rather than by omission.

**Did.** Executed the nine tasks of
`docs/plans/2026-10-13-s2a-model-seam-and-openai-compatible-plan.md` in eight code commits
(`511f5e4`..`85f194e`) plus this record. Four core defects closed: the advertised schemas now reach the
request, `toMessages()` renders an assistant tool call with its results, the streaming branch
keeps what it accumulated, and `AgentSession` no longer drops a call reported as failed
first. New files: `packages/models/src/transport.ts`, `sse.ts`, `openai-compatible.ts` and
`custom.ts`; `tsconfig.base.json` gained a path mapping to the core source. T-2 and T-6
moved to the archive and T-7 (S2b) opened.

**Verified.** `pnpm gate` exit 0 — `.superpowers/gate-s2a.txt`: 38 files and 319 tests, lint,
depcruise at 94 modules with the new `core-no-models` rule proven by a probe that was then
deleted, build, publint, attw, and `pack-smoke OK: 5 packages installed and imported from
tarballs`. The plan's pre-registered `workspace:*` risk did not materialize: one
`npm install` resolved the sibling tarball. The context validator, run with the baseline
after these records were written, reports no new findings.

**Unverified / open.** No live provider call was made; every fixture is recorded, so the wire
format is faithful to the documented shape rather than to an endpoint exercised today. The
streaming path and `CustomModel` are covered by tests and by no shipped agent, because both
shipped agents return `prefersStreaming = false`. The design record still sketches the
capability field as `supports` where the shipped interface says `capabilities`; that drift
is an owner decision and this plan deliberately left it alone. S2b has no plan yet.

**Next.** Write the S2b plan for the Anthropic, Gemini and HuggingFace adapters (T-7).

**Blockers.** T-5 waits on the owner: `docs/09-decisions/0003-pruning-surface-walker.md` is
proposed, not accepted.

**Artifacts.** `packages/models/src/openai-compatible.ts`,
`packages/models/test/agent-e2e.test.ts`,
`docs/plans/2026-10-13-s2a-model-seam-and-openai-compatible-plan.md`.

## 2026-10-13T19:41:34+03:00 — the S2a plan is written; execution is the next step

**State.** S2 is in progress and now has a plan it can be executed from. Nothing under
`packages/` has changed since the S0/S1 report, so the library is exactly where it was:
core green, ToolCallingAgent still unusable against a real provider.

**Did.** Wrote `docs/plans/2026-10-13-s2a-model-seam-and-openai-compatible-plan.md` with
nine tasks, and split S2 because four tier-1 adapters are four independent wire formats:
S2a is the seam plus `OpenAICompatibleModel` and `CustomModel`, S2b is Anthropic, Gemini
and HuggingFace. The plan front-loads four measured core defects — the loop never passes
`tools`, the streaming branch returns `toolCalls: []` with `EMPTY_TOKEN_USAGE`,
`toMessages()` drops assistant tool calls, and `AgentSession` drops a call whose failure
arrives first. T-2 moved to in_progress and T-6 (execute the plan) was added.

**Verified.** `python scripts/validate_context.py --root . --baseline docs/.baseline.json
--json` reports `{"new": 0, "baselined": 14, "errors": 0, "warnings": 0}`, and
`rotate.py --check` exits 0. The plan's first run produced four warnings; rewording three
quoted comments and one control line took them to zero. No code was run this session.

**Unverified / open.** Every code change the plan proposes is unexecuted, so all of it is a
proposal rather than a result, and the last green gate remains the close-out at `ba48d0b`.
The plan's pre-registered risk is `pnpm pack` rewriting `workspace:*` to `0.0.0` while
`pack-smoke.mjs` installs all five tarballs at once; Task 5 Step 6 measures that and names
the fallback. No fresh session has answered the five boot questions.

**Next.** Execute Task 1 of the plan, or have the plan reviewed first.

**Blockers.** None. T-5 waits on the owner.

**Artifacts.** `docs/plans/2026-10-13-s2a-model-seam-and-openai-compatible-plan.md`,
`docs/04-tasks.md`, `docs/memory/general.md`.

## 2026-10-13T19:34:09+03:00 — the adoption is closed out; S2 chosen; both pack patches recorded

**State.** The context pack is adopted and accepted, and S2 (model layer) is the
milestone in progress. The library is unchanged from the S0/S1 report: core
green, ToolCallingAgent still unusable against a real provider.

**Did.** Closed the adoption ledger — T-1 done, T-3 answered (S2), T-4 accepted —
and rotated those rows to `docs/tasks/archive-2026.md`; answered both open
questions in `docs/01-project.md` (revision 3); accepted
`docs/09-decisions/0001-pack-walk-excludes-vendored-trees.md`; added
`docs/09-decisions/0003-pruning-surface-walker.md` with `iter_surface()` in
`scripts/_packmodel.py`, now used by `walk()`, `c00_adapt()` and
`Pack.scoped_agents()`; corrected the false runtime claim in 0001 and added its
lesson to `docs/memory/general.md`.

**Verified.** `python scripts/validate_context.py --root . --baseline
docs/.baseline.json --json` reports `{"new": [], "baselined": 14, "errors": 0,
"warnings": 0}`, byte-identical before and after the pruner, in 433 ms against
179,240 ms before it. `pnpm gate` exited 0 on this tree at `e4e4b5a` and no
package source has changed since.

**Unverified / open.** No fresh session has answered the five boot questions from
the repository alone, so readability stays unproven. Bun and Deno are not
installed here, so those runtime legs are CI-only. Both pack patches are local
deviations; T-5 waits on the owner.

**Next.** Write the S2 plan, then execute it from a reviewed brief.

**Blockers.** None. T-2 waits on the S2 plan's tasks, T-5 on the owner.

**Artifacts.** `docs/09-decisions/0003-pruning-surface-walker.md`,
`.superpowers/validate-before-prune.json`, `docs/01-project.md`.

## 2026-10-13T18:47:31+03:00 — context pack adopted; S1 state recorded

**State.** Branch `context-pack-adoption` off `main` at `e4e4b5a`: the context
pack 2.0.0 is installed and its project facts are written. The library is where
the S0/S1 report left it — core green, ToolCallingAgent not yet usable against
a real provider.

**Did.** Installed the pack (57 files copied, 3 skipped, 10 skeletons created),
moved the five component entries to `packages/<id>/AGENTS.md` and rewrote the
router's component table; wrote `docs/01-project.md`, `docs/02-environment.md`,
`docs/06-glossary.md` and `docs/07-sources-of-truth.md` from measured facts; added
one decision record, one runbook, one decision-index row and two lessons; merged
three ignore lines into `.gitignore`; and patched `SKIP_TOP` so the pack's
walker stays out of the gitignored vendored trees.

**Verified.** `pnpm gate` at this tree: exit 0 — typecheck on 5 projects, lint,
depcruise 85 modules / 173 dependencies, 31 test files / 277 tests, build on 5
packages, publint clean on 5, attw, `ci:check`, pack:smoke. Per package: core
273 tests, the other four 1 each. `setup.py markers` reports 0 home markers.
`python scripts/validate_context.py --root .`: 0 errors, 14 warnings, all
inherited from pre-existing documents.

**Unverified / open.** No fresh session has answered the five boot questions from
the repository alone, so documentation readability is unproven. Bun and Deno are
not installed here, so those runtime legs are CI-only. The pack patch is a local
deviation and needs the owner's confirmation (T-4).

**Next.** Re-read this branch in a fresh session, answer the five boot questions
from the repository alone, then record the S2/S4 order.

**Blockers.** None for the adoption. T-3 waits on the owner's milestone choice,
which is also the ground the ToolCallingAgent gaps sit on.

**Artifacts.** `docs/02-environment.md`, `docs/09-decisions/0001-pack-walk-excludes-vendored-trees.md`, `docs/10-runbooks/gate.md`, `.superpowers/gate-output-adoption.txt`.
