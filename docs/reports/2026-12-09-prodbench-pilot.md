# Production comparison pilot — 2026-12-09 (live GUI, task A)

**Status:** complete. One run per arm, n=1; no reruns. Evidence directory:
`.dsh/prodbench/2026-12-09/` (manifest, four prompts, four worktrees, grading runs).

**Question.** Does applying the smolagents-ts package through the plugin make a
harness agent produce a *better result* or a *cheaper task* than the other agent
types the same build offers? The answer here is a guide for tuning the plugin
and the package, not a verdict.

## Setup

- **Surface:** live Web GUI at `http://127.0.0.1:3080` (profile `web`, build
  `0.2.1-rc.2-687f282-dirty`, server started 2026-12-07 22:36). The installed
  bundle under `~/.dsh/profiles/web/node_modules/dsh-smolagents` is the build
  that includes `maxWallMs` (T-94).
- **Route:** `opencode-go/deepseek-v4.1-flash`, reasoning effort Max, Full access,
  approval never (`danger-full-access`). The same route and effort for every arm.
- **Task:** task A — MCP structured-content validation (`structuredOutput: true`
  validates `structuredContent` against the output schema on the normal tool
  path, throws a typed `ToolOutputValidationError`, exports it, documents the
  pass-through cases).
- **Base:** a fresh `git worktree add --detach` of commit `bd26cb4` per arm,
  with `node_modules` junctions for the root and every package. Verified clean
  before each run. Prompts are byte-identical except the forced arm's extra
  sentence; each prompt names its own worktree path and forbids commits and
  edits outside `packages/mcp`.
- **Grading:** after the run, copy
  `.dsh/bench/hidden/task-a/bench-hidden-task-a.test.ts` into
  `packages/mcp/test/bench-hidden-task-a.test.ts` in the arm worktree and run
  `node node_modules/vitest/vitest.mjs run --root <worktree> --project mcp`.
  Pass = exit 0 with the hidden test file present in the output; the copy is
  removed afterwards.
- **Measurement:** parent tokens and wall clock from the DSH session record and
  the session transcript (decoded from `session.v4.jsonl.zstd`; wall is
  `turn/start` to `turn/end`). Child tokens and steps from the run artifact
  under `%TEMP%\dsh-smolagents-runs\<runId>\run.json` + `trace.json`.
- **Arms:** (1) `Standard mode`; (2) `Creator + PTC mode` (the profile default);
  (3) `Smolagents CodeAgent`, prompt identical to (1) — autonomy arm;
  (4) `Smolagents CodeAgent`, prompt adds: *"Use smolagents_run exactly once to do
  the implementation work ... do not implement the change yourself."* — forced arm.

## Results

| arm | pass | wall s | parent steps | parent tool calls | parent uncached in | parent out | parent cache read | child outcome | child tokens |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Standard mode | **1/1** | 660.5 | 31 | 46 | 97,629 | 17,390 | 2,282,880 | — | — |
| Creator + PTC mode | **1/1** | 811.4 | 32 | 31 (`run_code`) | 107,767 | 28,223 | 2,332,288 | — | — |
| Smolagents CodeAgent (autonomous) | **1/1** | 231.9 | 25 | 45 | 82,047 | 14,365 | 1,538,304 | not called (0 child runs) | 0 |
| Smolagents CodeAgent (forced) | **1/1** | 919.6 | 36 | 57 (incl. 1 `smolagents_run`) | 109,822 | 26,965 | 2,766,848 | **error: limitTotalTokens** after 29/60 steps, 31 child tool calls | 44,751 in / 14,315 out; 959,930 counted |

**Cost proxies per solved task** (all arms solved, so cost per solved task = cost):

| arm | billed tokens (uncached + output) | processed tokens (incl. cache read) | weighted proxy* | wall/run |
| --- | --- | --- | --- | --- |
| Standard mode | 115,019 | 2,397,899 | 343,307 | 11.0 min |
| Creator + PTC mode | 135,990 | 2,468,278 | 369,219 | 13.5 min |
| Smolagents autonomous | 96,412 | 1,634,716 | 250,242 | 3.9 min |
| Smolagents forced | 195,853 (136,787 parent + 59,066 child) | 3,863,565 (2,903,635 + 959,930) | 562,624 | 15.3 min |

* Assumes cache-read tokens cost 1/10 of a fresh input token. The reseller's
actual price table is not in the repository and no dollar amount is claimed; this
column is an explicitly labelled comparison index only.

**Fair accounting, including sub-agents (added 2026-12-09T21:45).** The owner asked
that the sub-agent's tokens, steps and time be counted in the comparison, not listed
beside it. Totals below are parent + every child it spawned; a child counts its
recorded steps, its tool calls, its billed tokens and its wall inside the parent turn.

| arm | total billed | total processed | model turns (parent+child) | tool calls (parent+child) | wall (child share) |
| --- | --- | --- | --- | --- | --- |
| Standard mode | 115,019 | 2,397,899 | 31 + 0 | 46 + 0 | 660.5 s (0) |
| Creator + PTC mode | 135,990 | 2,468,278 | 32 + 0 | 31 + 0 | 811.4 s (0) |
| Smolagents autonomous | 96,412 | 1,634,716 | 25 + 0 | 45 + 0 | 231.9 s (0) |
| Smolagents forced | **195,853** | **3,863,565** | **36 + 27** | **57 + 31** | 919.6 s (209.7 s, 22.8%) |

The forced child recorded 29 steps in the runner (27 action/model turns), 31 tool
calls, 44,751 uncached input + 14,315 output = **59,066 billed**, and 959,930
cache-inclusive processed tokens (900,864 cache reads). Marginal cost of the child in
that arm: +43% over the arm's own parent-only bill (136,787), +70% over Standard's
whole bill, +103% over the autonomous arm's; it added 4.0× the autonomous arm's wall
clock to the forced arm. Because all four arms solved the task, the fair ranking is
unchanged — autonomous, Standard, Creator + PTC, forced — but the forced arm's gap is
larger than a parent-only table shows.

**Measurement defect this exposed.** On a failed child the runner writes
`tokenUsage: {0,0,0}` and `timing: null` into `run.json` and throws an error that
carries no usage; the real numbers exist only in `trace.json` step entries and were
recovered by summing them. A parent-only ledger, and a failed-mode artifact, both
understate a delegation by the whole child. Tracked as T-98 and fixed before any
further benchmark. The other three arms have zero children — verified by their tool
call counts, which contain no `subagent`/`smolagents_run` call — so their totals are
unaffected.

Diff shape after each run (all inside `packages/mcp`, no commits):
Standard 7 files / +99/-10; Creator + PTC 7 files / +99/-9; Smolagents autonomous
7 files / +99/-10; Smolagents forced 8 files / +198/-9 (adds README + AGENTS edits
and a much larger test file). All four worktrees pass the hidden test and the
whole `mcp` suite (155/155 tests for the three direct arms, 159/159 for the forced
arm, which also carries the parent's extra visible tests).

## What happened

**Standard mode** read the package instruction files, edited seven files, ran the
suite, and reported a complete solution. No delegation tool exists in this preset.

**Creator + PTC mode** used one `run_code` program per step (31 calls), edited the
same seven files, and also passed. Slower than Standard but the same diff shape;
PTC did not buy a measurable quality gain on this task.

**Smolagents autonomous** had the `smolagents_run` tool schema and the strict
delegation persona in its system message — both verified in the transcript
(`smolagents_run` occurs twice: once in the persona text, once as the tool
definition) — and still worked directly with `pwsh`/`read`/`edit`: **0 child
calls**, 25 steps, the fastest and cheapest run of the pilot. The persona is an
instruction, not an enforcement; on a focused single-package task the model
judged direct work better and ignored it.

**Smolagents forced** called `smolagents_run` once, as instructed. The child ran
29 of its 60 allowed steps and 31 tool calls in about 3.5 minutes, wrote the
source and test changes, then stopped with `The run reached its budget
(limitTotalTokens)`. The parent reported the failure honestly, fixed one type
error the child left in its test expression, finished the documentation the child
never reached, ran the suite, and passed. This is the only arm where the package
did any work; it added 59.1K child billed tokens and the run took about 8 more minutes to
finish after the child died, and the arm's own final answer says so.

## Findings

1. **Quality is not separable on this task at n=1.** All four arms pass; three
   converge on nearly the same patch. Task A is too small and too well specified
   to distinguish agent quality. A production comparison needs a harder task
   (multi-package, ambiguous, or longer-horizon) or repeated tasks.
2. **Autonomous adoption failed on a focused task.** The strict persona and the
   tool schema were both present, and the model delegated 0 times. Earlier
   "2/2 unprompted delegation" was on a broad GUI task; this pilot shows the
   persona does not generalise to every task shape. Treat delegation as
   opt-in/opportunistic, not guaranteed.
3. **Forced delegation is currently budget-limited, not quality-limited.** The
   child produced real edits but was cut off by the package's *hard* run ceiling:
   `RUN_LIMITS_CEILING.maxTotalTokens = 1_000_000` in
   `packages/core/src/session/budget.ts`. The ceiling clamps every caller
   request, and the host row sets no `maxTotalTokens`, so the child spends the
   default ceiling and stops. Configuring the plugin alone cannot raise it —
   this needs a package change (raise the ceiling, or make the deployment's
   ceiling configurable and pass it from the plugin).
4. **The child spends that budget on real multi-file work.** 29 steps, 31 tool
   calls, 44,751 fresh input + 14,315 output tokens, ~960K counted tokens: it read
   large source/test files and edited several of them before the cap. A repo-scale
   task needs a larger ceiling; 1M is below the observed need for a single-package
   task at this repo's file sizes.
5. **Cost ranking, n=1:** cheapest is Smolagents autonomous (96.4K billed /
   1.63M processed / 3.9 min), then Standard (115.0K / 2.40M / 11.0 min), then
   Creator + PTC (136.0K / 2.47M / 13.5 min), then Smolagents forced (195.9K /
   3.86M / 15.3 min). The autonomous arm is not evidence for the package: it
   never used it.
6. **The child's cost is invisible to the parent ledger.** `smolagents_run`
   returns its own tokens and steps, but the DSH session totals do not include
   them; the pilot had to read `run.json`/`trace.json`. Any cost-per-task claim
   that uses only parent counters will understate the package path. On failure it
   is worse: `run.json` reports zero usage and the thrown error carries none, so
   even the artifact understates the child until the trace is summed by hand.
7. **The fair totals do not overturn the pilot, they sharpen it.** The forced arm's
   whole bill is 195,853 billed / 3.86M processed, and its 209.7 s child is 22.8% of
   its 919.6 s wall. Against the autonomous arm that never used the package, the
   forced path cost +103% billed and 4.0× the wall for the same grade on this task.
   That is a statement about this task and a failed child, not a general package
   verdict; see the routing council for the retest that would make it one.

## Recommendations (ordered)

1. **Package: make the run ceiling deployable.** Raise
   `RUN_LIMITS_CEILING.maxTotalTokens` (e.g. to 5,000,000) or let the deployment
   pass a ceiling. Add/adjust the budget tests and a changeset, then run
   `pnpm gate`. Without this the shipped delegation path is capped below
   observed need, and every later benchmark measures the cap rather than the
   agent.
2. **Plugin: set the child budget explicitly** in `smolagents-run-host` config
   (`maxTotalTokens: 2_500_000` once (1) lands; `maxSteps: 60` stays) and surface
   child usage in the tool result and the run artifact (the tool already returns
   tokens; the parent ledger still omits them, and the failure path reports zero
   usage — T-98 fixes that first). Refresh the installed profile copy
   and restart the GUI once.
3. **Adoption: do not promise delegation-first.** Either target broad tasks where
   the persona fires, make delegation an explicit user choice in the preset's
   visible prompt guidance, or run a controlled adoption test (n=3 with and
   without an explicit "delegate this" sentence) before tuning the persona
   further. Hiding the parent's tools is not possible; the parent tool plane is
   inherited.
4. **Do not spend the T-96 12-run extension yet.** At the shipped 60-step child
   budget, a task like A dies at the 1M token ceiling, not at 60 steps; the
   extension would measure the same class of cap failure. Fix (1)+(2), retest one
   forced run, then refreeze the extension with the corrected budgets.
5. **Next comparison, when funded:** arms Standard, Creator + PTC, Smolagents
   autonomous, Smolagents forced; tasks A and B; n=3; record child budget,
   adoption count, parent+child tokens, wall; no pooling with this pilot.

## Limits

- n=1 per arm, single task, single route/effort; no variance estimate.
- Wall times include model queue/network latency in the GUI environment.
- The GUI server was started 2026-12-07 22:36; the installed bundle includes
  T-94 but the profile patch/host row is whatever that process loaded at start.
- The profile's `web` patch file targets no preset row: the roster and host row
  come from the installed bundle, so the GUI can be behind the working tree even
  when the build identifies as dirty. Results are for the installed build.
- No dollar price is claimed: the weighted proxy is labelled and assumes a 10:1
  cache-read ratio.
- Hidden-test grading is a lower bound on quality; it cannot see design taste,
  documentation quality or future maintainability.

## Artifacts

- `.dsh/prodbench/2026-12-09/manifest.json` — arms, worktrees, base commit.
- `.dsh/prodbench/2026-12-09/<arm>/prompt.txt` — exact prompt per arm.
- `.dsh/prodbench/2026-12-09/<arm>/worktree` — graded working trees.
- `.dsh/prodbench/2026-12-09/analyze_session.py`, `final_analysis.py`,
  `inspect_sessions.py` — transcript decoders used for wall clock and tool calls.
- Session IDs: Standard `session-0458ef5f-478e-4a70-9af2-bc02bf53f1d1`,
  Creator + PTC `session-4cad1210-bb2d-4b61-b600-15371ee84ca5`,
  Smolagents autonomous `session-fd0dbb93-bf03-4dbf-ae0b-b40f7c58c651`,
  Smolagents forced `session-fd461983-ab06-4718-9776-c73d36a63433`.
- Child run: `%TEMP%\dsh-smolagents-runs\4c1cda31-dca7-4473-906e-1f46e3000602\`
  (`run.json`, `trace.json`, `transcript.md`).
