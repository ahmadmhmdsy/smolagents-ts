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
<!-- rotate:end -->
