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
<!-- rotate:end -->
