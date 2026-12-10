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
<!-- rotate:end -->
