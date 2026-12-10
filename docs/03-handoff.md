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
<!-- rotate:end -->
