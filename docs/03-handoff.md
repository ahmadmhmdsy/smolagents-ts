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
<!-- rotate:end -->
