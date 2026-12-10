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
<!-- rotate:end -->
