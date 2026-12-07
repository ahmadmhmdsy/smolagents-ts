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
<!-- rotate:end -->
