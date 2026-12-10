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
<!-- rotate:end -->
