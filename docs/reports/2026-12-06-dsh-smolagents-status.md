# Status — the package and the harness plugin, 2026-12-06

**Contract**

- **Role:** the owner-facing status report on smolagents-ts (the package) and dsh-smolagents (the harness plugin): what exists, what is verified, what is partial, the gaps, and what is needed.
- **Mutability:** history — dated record; later status is a new report.
- **Read when:** planning the next investment in the integration, or asking whether it "works".

## The short answer

**Delivered: yes, as designed.** The package is a published, gated implementation; the plugin is a working
delegation backend mounted three ways in DeepSeek Harness (a visible `smolagents_run` tool, an external
`smolagents` SubagentProvider, and a selectable **Smolagents CodeAgent** preset). It runs real work in the
live GUI with the harness's own model route and tools, and writes per-run artifacts.

**Works fully? No — partially, and honestly so.** Two things are still open: the running GUI is one restart
away from the **patched** build (T-91), and the benchmark that was supposed to measure the package is a
**pilot**, not a measurement, because its pre-registered cap bound the control arms (T-92).

## What exists

| item | state |
| --- | --- |
| `smolagents-ts` package | v0.2.0 on npm; 13-stage `pnpm gate`; decision 0049 implemented (MCP structured-content validation + per-run executor factory) in `1fd5c17`, parity test updated in `8966f0f` |
| `dsh-smolagents` plugin v0.1.0 | source `E:\dsh-plugins\dsh-smolagents`; bridge core (model, tools, runner), `smolagents_run` tool, `smolagents` provider, preset row, host-plane tool row, 7/7 offline tests |
| Installed | `web` profile (live, GUI picker shows the preset) and `smolbench` profile (headless) |
| Run artifacts | `run.json`, `trace.json`, `transcript.md` per run under `%TEMP%\dsh-smolagents-runs\<runId>`; failures now write evidence too |
| Benchmark scaffold | frozen pre-registration (`9a463e3`), hidden tests, runner, manifest, 18 kept runs, report |

## What is verified (evidence, not claims)

- The preset mounts in a live `web` profile and is selectable; it ran two real GUI tasks: a narrow task
  **succeeded** (child counted 58 with 6 steps and 1 child tool call, parent verified; artifact dir
  `780fcd1a…`), a broad combined task failed in the child and the parent recovered and verified the numbers
  itself.
- The real-task failure exposed the bridge's worst bug — the package's system prompt arrives as
  `messages[0] role:'system'` and was being dropped — fixed and re-proven (child succeeded with 12 steps,
  8 child tool calls, 58 files / 11,386 lines, parent-verified).
- A second failure path (a "No files found" glob result read as data, then fabricated) produced three fixes:
  grounding instructions, a 30-step default budget, and failure artifacts.
- The package contracts from decision 0049 are implemented, tested and green through `pnpm gate`, and CI is
  green on the latest commit (`6663870`).
- The T-90 matrix ran all 18 runs and kept every artifact: **1/18 pass**, with the cap confound documented.

## What is partial, and its gaps

1. **The live GUI is one restart behind.** The profile copy on disk is the patched build (22:09); the running
   process still holds the 21:34 build. Until the restart, the live preset lacks the grounding rules and the
   30-step budget. This is T-91, not a code defect.
2. **No benchmark result.** The pre-registered 600k parent-token cap was too small for the standard preset:
   ten of twelve B0/B1 runs hit it, while B2 stayed at 25k–131k. The B2-vs-B0 and B1-vs-B2 contrasts are
   therefore unattributable; the 1/18 pass is a pilot observation. T-92 (refrozen, cap ≥ 2M or per-step,
   child usage surfaced) is the corrective run, not a rerun on a hunch.
3. **Delegation cost is invisible to the harness.** The SubagentProvider seam has no usage field, so the
   child's tokens never enter the parent ledger; they exist only in the run artifacts. Any cost claim needs
   the artifact path.
4. **Tool-observation fidelity is text-only.** Harness tool results reach the child as rendered text; the child
   must probe shape and parse counts, and one run showed how a sentinel string can be misread as data. Grounding
   instructions reduced the risk; returning structured values is still a v1.1 gap.
5. **The approval gate is not inherited by the child.** When the child calls a tool through
   `ctx.tools.execute`, the tool runtime and fs/shell sandbox apply (fail-closed on denial), but the parent
   loop's interactive approval prompt does not. On a live `danger-full-access`/`never` profile this changes
   nothing; on a guarded profile it must be stated. It is not a sandbox bypass, but it is not the same consent
   path.
6. **Not a native agent type.** By decision 0048 the child has no local Session, no step/tool cards, no live
   transcript in the parent log, no resume, and no reasoning/image pass-through. The session loop remains
   dsh-agent-loop. Option C (own AgentFactory) is a fork-level project, deferred, not a bug.
7. **Small-bore limits:** media is text-only v1; the child inherits the parent's tool plane (including tools it
   should not use unless named); failure artifacts were added late; the plugin source is outside version
   control (private local bundle).

## What you can expect from it today

- Select **Smolagents CodeAgent** and give it substantive work; it will delegate to a CodeAgent child that
  writes JavaScript, calls the harness's own tools, and returns an answer plus an artifact directory you can
  inspect step by step.
- From a normal preset, call `smolagents_run` directly (or `smolagents_delegate` through the provider) for
  the same delegation without switching modes.
- Honest failure reporting: if the child fails or hits a limit, the parent is told and can verify; a failed run
  keeps its transcript.
- **Not** expect: a second harness session-like experience, child cards in the transcript, child cost in the
  usage panel, resume of a child run, or a benchmark number comparing it to the standard agent.

## What is needed to call it "working as we need it"

1. **One restart** — clears T-91 and gives the GUI the patched build (grounding rules, 30-step budget, failure
   artifacts). Then a live broad-task run for the record.
2. **T-92, the refrozen rerun** — cap sized from observed need (≥2,000,000 parent tokens or per-step), child
   usage read from artifacts, same 18-run matrix; only that rerun may produce a comparison.
3. **A decision on the two honest gaps** if your requirement is stricter: (a) structured tool results for the
   child (fidelity), and (b) the approval-bridge policy for child tool calls. Both are small, both need a
   decision, neither blocks use.
4. **If "agent type" means a native harness loop** — say so explicitly; that is Option C, a fork-level
   multi-week project the council already ruled out for v1, not a fix to the plugin.

## Council context

The four-review council (2026-12-05, `.dsh/council/`) converged on exactly this shape: build the bridge as a
delegation backend and a preset, never claim a native loop, measure only if package participation is the sole
difference, and keep the package-only arm as the primary contrast. The implementation, the real-task runs and
the T-90 report all confirm that framing rather than contradicting it: the integration works as a delegation
backend; its weak spot is measurement discipline under a cap, not the bridge's ability to run work.

**Verdict:** the package and plugin are delivered and usable as a delegation backend; the integration is
**partially validated**, with a concrete two-step path (restart, then T-92) to a defensible result, and a
clear list of what would still be missing if the requirement was a native agent type.
## Update 2026-12-07T17:26+03:00 — T-91 closed: the patched build works in the live GUI

After the owner's restart the live GUI ran the broad task through **Smolagents CodeAgent** with the patched build (grounding rules, 30-step default, failure artifacts): the child **succeeded** (14 steps, 4 child tool calls, 28,011 in / 9,480 out tokens, 141 s), returned **58 files / 11,453 total lines (10,605 non-blank)**, and the parent verified both numbers with its own `glob`, `pwsh` and `Get-ChildItem` calls before answering. Artifact dir `c93b539d-e1b7-417c-9d87-6ed73ff65cb0`; GUI session `session-5dc8d555-89a1-468a-879a-edf4a39392d5`; screenshot `evidence/gui-10-t91-success.png`. The line totals differ from the 2026-12-05 runs because the repository grew (decision 0049 implementation landed); the convention (total vs non-blank) is the same and was explained by the parent.
## Update 2026-12-09T18:55+03:00 — T-92 completed: the pilot's 1/18 was the cap; the delegation question is still open

The refrozen 18-run matrix (parent cap 2,000,000; run root `.dsh/bench/2026-12-07/`) completed with **7/18 passes**: B0 4/6, B1 2/6, B2 1/6. The pilot's 1/18 was the 600k cap — B0 passes task-a 3/3 and task-b once at 1.87M tokens. But **12 of the 14 child runs in B1/B2 died at the frozen 30-step child budget**, and every delegated-arm failure coincides with such a dead child; the shipped integration uses 60 steps (T-94). One B1 run (B1-task-a-2) is recorded as a wall-clock stop that is an artifact of the DSH session suspending its process tree for 41 hours, not model speed.

T-92 therefore answers the cap question and leaves the delegation-quality question open. **T-96** proposes a refrozen 12-run B1/B2 extension with `childMaxSteps: 60` (≈6M parent tokens); it needs the owner's yes. Full report: `docs/reports/2026-12-09-dsh-benchmark-t92.md`. The runner was rebuilt and proved after an unrelated truncated write (T-95: `--dry-run` 18/18 worktrees, `--verify` 4/4, 0 model invocations). Live-GUI final validation of the preset remains as recorded in the handoff: unprompted delegation, child success, parent verification.

## Update 2026-12-09T21:25+03:00 — production comparison pilot: a tie on task A, 0/1 autonomous delegation, and a 1M-token child ceiling

Four live-GUI arms ran the same task A in fresh worktrees at `bd26cb4` and were graded by the hidden test: **Standard 1/1** (660 s, 115.0K billed parent tokens), **Creator + PTC 1/1** (811 s, 136.0K), **Smolagents CodeAgent autonomous 1/1** (232 s, 96.4K, **0 child calls**), **Smolagents forced 1/1** (920 s, 136.8K parent + 59.1K child). The autonomous preset had the strict persona and the `smolagents_run` schema in its system message and still worked directly with `pwsh`/`read`/`edit`; the forced child wrote the implementation then died at `limitTotalTokens` after 29/60 steps, and the parent recovered, fixed one type error, added the docs and passed. The package therefore added cost and no measurable quality on this task — and the cap is the package's hard `RUN_LIMITS_CEILING.maxTotalTokens = 1_000_000` (`packages/core/src/session/budget.ts:26`), not a plugin setting. T-97 asks the owner to raise or expose that ceiling and retest one forced run; T-96 is gated on it. Full report: `docs/reports/2026-12-09-prodbench-pilot.md`; evidence `.dsh/prodbench/2026-12-09/`.

