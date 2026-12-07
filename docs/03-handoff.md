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
<!-- rotate:end -->
