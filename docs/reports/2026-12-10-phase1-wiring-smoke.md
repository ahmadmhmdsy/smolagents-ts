# Phase 1 wiring smoke (Z) — 2026-12-10: the child tool plane is rejected by the harness

**Contract.** This report records the first live Z wiring smoke, pinned to the runs and the build
below. It answers G1 for the Phase 0 build: the smoke rejected it. The pre-registration is in
`docs/plans/2026-12-10-bridge-package-v1-1-plan.md` ("Phase 1 pre-registration"). No Phase 2
work follows from a rejected G1.

## What was set up

- Clean worktree at `bd26cb4` at `.dsh/prodbench/2026-12-10/phase1/z/wt`; `pnpm install --frozen-lockfile`
  from the lockfile (11 s); baseline `pnpm vitest run --project models` exits 0 (20 files,
  157 tests, 20 s).
- One injected line: `packages/models/src/openai-compatible.ts:372`,
  `stream_options: { include_usage: true }` changed to `false`. Confirmed failing:
  2 files / 2 tests, `expected { include_usage: false } to deeply equal { include_usage: true }`.
- Arm run through the live `smolagents_run` tool with the task: repair the one-line defect,
  rerun until exit 0, report the final vitest summary. The child's six-tool plane was
  `read write edit pwsh glob grep`; pack 25,568 chars; 1M token ceiling; 900 s wall.

## Result: rejected

| run | wall | memory / action steps | child tool calls | processed | state |
|---|---|---|---|---|---|
| `7c915210` (first attempt) | 117.6 s | 23 / 21 | 9 | 235,637 | error: cancelled by the parent's 120 s deadline |
| `c215cd7d` (the recorded smoke) | 598.9 s | 54 / 52 | 69 | 780,200 | error: cancelled by the parent's 600 s deadline |

Billed tokens for `c215cd7d`: 14,235 input + 36,877 output = 51,112 (cache makes the processed
total larger). The defect was **not fixed**; the worktree diff still holds only the injected line.

The decisive number: **0 of 69 child tool calls succeeded**. Every one of the 63 `pwsh`,
3 `glob` and 3 `read` attempts returned the same harness error:

> unknown tool "pwsh": only `run_code` is callable directly — call `pwsh` from inside a
> `run_code` program instead

## Root cause (falsifies a Phase 0 claim)

The bridge builds the child plane from the parent's tool schemas and executes each call through
`ctx.tools.execute` (`src/bridge/tools.ts`). In this deployment the tool presentation mode is
`ptc`: the registry collapses every non-`run_code` model-direct call
(`packages/core/tools/src/index.ts:1359-1361`, `:1474-1481`). A nested dispatch bypasses the
collapse only when its execution carries a `parent` token
(`packages/core/tools/src/index.ts:1416`; the `run_code` program does exactly that at
`packages/core/tools/src/ptc.ts:547-556`). The bridge did not pass one, so every child call was
classified as a model-direct call and denied before dispatch.

So Phase 0's "six-tool plane" was true only of the advertised names; execution was never live-tested
(the offline tests faked the tools service, and the Phase 0 smoke called no tool). The wiring smoke
is exactly the check that catches this.

## Fix (built and tested; not yet live)

- `src/bridge/tools.ts`: `BridgeToolsInput.parentToken`; forwarded as `parent` on
  `ctx.tools.execute`.
- `src/bridge/runner.ts`: `BridgeRunInput.parentToken` passed into `bridgeTools`.
- `src/tool.ts`: `parentToken: exec.token` from the `smolagents_run` execution.
- `test/phase0.test.mjs`: A12 builds a plane that returns the collapse error without a parent,
  and runs the registered tool with a token: the child's call carries `parent: 'tok-1'` and the
  run succeeds; without a token the same plane produces the collapse error.
- `npm test`: 20/20 pass. Installed copy dist refreshed (all 9 files hash-match the source build).
  A restart is required before the running GUI loads it.

## Format observation (T-101 input)

The first child reply was native DSML markup, not a fence; it became the loop's repair observation
and the run continued (5 AGENT_PARSING steps out of 52). This is a pack-heavy child (25.5 KB pack
with the worktree's own AGENTS.md files), and it contrasts with the 0/48 markup in the pack-free
probe. One run is not a rate; it is a reason to repeat the probe with the pack in Phase 4, and it
confirms the repair path keeps markup from being fatal.

## Decision table (pre-registered) applied

- The child did not die on the 1M ceiling (780,200 processed) or its own 900 s wall; it was
  cancelled by the calling program's deadline after looping on denied tools. The failure is the tool
  plane, not the ceiling, so raising a ceiling would not have helped.
- G1: **rejected for this build**. Phase 2 (T-97 ceiling) stays blocked. T-104 carries the fix;
  after the owner restarts the GUI the same Z task is rerun once, unchanged, and only that result
  can move G1.
- The Standard arm was not run in this session (the pre-registered n=2/arm comparison could not be
  staged headlessly: the available headless profile has no provider adapter). That is a deviation
  from the pre-registration, recorded here; the rejection does not depend on it, because the child's
  tool calls failed on the harness's own error before any comparison.

## Honest limits

- n=1 recorded smoke; the first attempt (120 s) is shown for the cancellation path, not counted as a
  second sample.
- The child was cancelled by the parent call deadline, not by its own limits; the bridge's own tool
  deadline is 3,600 s, so a normal harness call would not have cut it at 600 s. The cancellation path
  itself behaved correctly (failure ledger, tokens, artifacts).
- The fix is proven against a fixture that models the collapse predicate, not yet against the live
  registry.

## Artifacts

- `.dsh/prodbench/2026-12-10/phase1/z/wt` — worktree with the injected defect still in place.
- `.dsh/prodbench/2026-12-10/phase1/z/z-defect.patch.txt` — the injected diff.
- `.dsh/prodbench/2026-12-10/phase1/z/bridge-run-1.json` — absent: the first tool call was
  cancelled by the runner deadline; the authoritative evidence is the run directory below.
- `C:/Users/AHMADM~1/AppData/Local/Temp/dsh-smolagents-runs/c215cd7d-86e7-47de-8fe4-e65cab1887cc/{run.json,trace.json}`
  — 54 steps, 69 tool calls, 69 collapse errors.
- `7c915210-ed07-4123-a4b7-e6eba9ae6dbd` — the 120 s attempt.
- A12 in `E:/dsh-plugins/dsh-smolagents/test/phase0.test.mjs`.

## Addendum: Z rerun after the restart — pass (2026-12-10T15:06+03:00)

The owner restarted the GUI, so the installed build with the nested-dispatch fix went live. The
same task, worktree and injected defect were rerun unchanged.

| measure | value |
|---|---|
| state | success |
| action / memory steps | 10 / 13 |
| child tool calls | 8 (6 pwsh, 1 read, 1 edit), **0 collapse errors** |
| wall | 94,043 ms |
| billed input / output | 15,166 / 2,201 = 17,367 |
| processed total | 130,391 (cache 113,024) |
| limits | 60 steps, 900,000 ms, 1,000,000 total, clamped false |
| pack | 30,152 chars, 7 sources, not capped |

The child diagnosed the defect, edited line 372, reran the suite and reported 20 files / 157
tests passing. Independently verified afterwards: worktree clean at `bd26cb4`, 
`pnpm vitest run --project models` exits 0 (20/157, 15.3 s). Artifacts:
`C:/Users/AHMADM~1/AppData/Local/Temp/dsh-smolagents-runs/2823b360-14d0-4d53-91c6-65958697cd8e`, 
result copy at `.dsh/prodbench/2026-12-10/phase1/z/bridge-run-live-1.json`.

Three `AGENT_PARSING` steps remained (the format repair path was used again); they cost steps but
recovered. This is the pack-heavy child again, not a new failure mode.

## G1 verdict

**Pass.** The probe corpus is captured and the Z smoke now passes, with usage matching the
artifact (17,367 billed / 130,391 processed; the tool result and `run.json` agree). The
pre-registered success row is met, so Phase 2 is allowed. Limits of this evidence: n=1 Z run,
one route, and the Standard arm remains unrun; no comparative tax claim is made.
