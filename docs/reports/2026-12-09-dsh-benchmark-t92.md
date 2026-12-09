# T-92 — cap-corrected benchmark: results and verdict

Date: 2026-12-09. Pre-registration: `docs/reports/2026-12-06-dsh-benchmark-preregistration.md`, amended and refrozen for this rerun (commit `2868d21`). Run root: `.dsh/bench/2026-12-07/`; base `bd26cb4`, implementation `1fd5c17`; route `opencode-go/deepseek-v4.1-flash`; parent cap 2,000,000 tokens; wall cap 45 minutes; child cap 30 steps / 120 s per action (unchanged from the pilot).

## What ran

All 18 frozen runs completed (6 per arm, 3 repeats per task). No infrastructure failure. The runner was rebuilt after an unrelated truncated write (T-95) and proved with `--dry-run` (18 worktrees, 0 model invocations) and `--verify` (hidden tests fail 2/2 on `bd26cb4`, pass 2/2 on `1fd5c17`) before the first scored run.

## Headline

- **Pass rate:** 7/18 — B0 4/6, B1 2/6, B2 1/6. Per cell: B0-task-a 3/3, B0-task-b 1/3, B1-task-a 1/3, B1-task-b 1/3, B2-task-a 0/3, B2-task-b 1/3.
- **Caps:** 5 parent-token caps (B0 ×2, B1 ×2, B2 ×1) and 1 wall-clock stop (B1-task-a-2, an infrastructure artifact — see Deviations). 0 infrastructure failures.
- **The pilot's 1/18 was the 600k cap.** With 2,000,000 tokens B0 passes task-a 3/3 and task-b once at 1,867,255 tokens; only 2 of the 6 B0 runs still hit the cap and both are task-b. The T-90 headline is superseded.
- **Delegated arms do not show a pass@1 advantage in this matrix**, but **12 of 14 child runs died at the frozen 30-step budget** ("The run reached its budget (limitTurns)"), so this matrix measures the 30-step child, not the shipped integration (60 steps since T-94).

## Per-run evidence

| run | pass | cap | parent tokens | parent steps | parent calls | child calls (outcome) |
|---|---|---|---|---|---|---|
| B0-task-a-1 | yes | — | 1,503,468 | 34 | 47 | 0 |
| B0-task-a-2 | yes | — | 1,636,149 | 33 | 49 | 0 |
| B0-task-a-3 | yes | — | 1,050,594 | 23 | 50 | 0 |
| B0-task-b-1 | no | parentTokens | 2,064,461 | 28 | 68 | 0 |
| B0-task-b-2 | yes | — | 1,867,255 | 30 | 72 | 0 |
| B0-task-b-3 | no | parentTokens | 2,042,438 | 32 | 76 | 0 |
| B1-task-a-1 | yes | — | 733,546 | 18 | 38 | 1 (limitTurns) |
| B1-task-a-2 | no | wallMs | 483,600 | 14 | 33 | 1 (limitTurns) |
| B1-task-a-3 | no | parentTokens | 2,030,478 | 40 | 61 | 1 (limitTurns) |
| B1-task-b-1 | no | parentTokens | 2,033,285 | 34 | 69 | 1 (limitTurns) |
| B1-task-b-2 | no | — | 664,801 | 13 | 29 | 0 |
| B1-task-b-3 | yes | — | 968,303 | 23 | 35 | 1 (limitTurns) |
| B2-task-a-1 | no | — | 385,703 | 8 | 9 | 3 (limitTotalTokens, success, limitTurns) |
| B2-task-a-2 | no | — | 25,617 | 2 | 1 | 1 (limitTurns) |
| B2-task-a-3 | no | — | 93,040 | 6 | 5 | 1 (limitTurns) |
| B2-task-b-1 | yes | — | 689,040 | 21 | 20 | 2 (limitTurns, success) |
| B2-task-b-2 | no | parentTokens | 2,001,892 | 45 | 45 | 1 (limitTurns) |
| B2-task-b-3 | no | — | 58,996 | 4 | 3 | 1 (limitTurns) |

## Parent token accounting

| arm | passes | total parent tokens | median, all runs | median, passing runs | tokens per pass |
|---|---|---|---|---|---|
| B0 | 4/6 | 10,164,365 | 1,751,702 | 1,569,809 | 2,541,091 |
| B1 | 2/6 | 6,914,013 | 850,925 | 850,925 | 3,457,006 |
| B2 | 1/6 | 3,254,288 | 239,372 | 689,040 | 3,254,288 |

Read this table with the child budget in mind: a delegated parent that trusts a dying child spends little and fails fast, which depresses its median without producing passes. Tokens per pass is therefore not a usable efficiency comparison in this matrix; only the pass counts and the shape of the failures are.

## Child telemetry (from `artifacts/<child>/run.json`)

- 14 child runs in total: **2 success**, **11 `limitTurns`**, **1 `limitTotalTokens`**.
- The two successful children: B2-task-b-1's second call, 16 steps / 18 child tool calls / 167,039 total tokens / 217 s; B2-task-a-1's second call, 32 steps / 34 child tool calls / 592,830 total tokens / 430 s (the 32 steps over the nominal 30 were recorded by the child itself; the run may have started under an earlier turn allowance).
- Dying children report `tokenUsage` 0 in their failure record, so child token usage is only measurable for the successful children. That is a package-side record gap (T-90 limits section), not a runner choice.
- Every delegated-arm failure coincides with a child that died at the budget; in B2-task-a-1 and B2-task-b-1 a retry produced a successful child, and B2-task-b-1 then passed.

## Deviations from the pre-registration

1. **B1-task-a-2 wall stop is an artifact.** The run started 2026-12-08T00:29 local and its parent turn was still live when the DSH session suspended the run's process tree during an idle period of the session; when the session resumed on 2026-12-09, the run had 147,853,753 ms of wall clock (41 h) and the 45-minute watchdog stopped it. Recorded as `cap-wallMs` fail, kept as recorded, never rerun (prereg: no rerun replaces a scored run). It is not a model-speed observation.
2. **Child budget mismatch.** The frozen `childMaxSteps: 30` was used. The shipped integration sets 60 (T-94, live default). The delegated-arm numbers therefore understate the integration as shipped; this is a pre-registration/configuration mismatch, stated here rather than corrected post hoc.
3. **B2 is intent, not enforcement.** B2-task-b-2 ran 45 parent steps and hit the parent cap, and B2-task-a-1 made 3 child calls, both against the B2 prompt's "exactly once, no file work yourself" protocol. B2's pass count is a lower bound on what a parent does when told to delegate, not a measurement of a pure package-only harness.

## Power and limits

n = 3 per cell; single machine; one hosted model route; no seed; possible provider drift across the 27-hour window (the session suspension above is part of that window); arms differ in prompt as well as in tool availability. A 1/3 vs 1/3 vs 0/3 split has ranges that overlap completely; nothing here is a statistical result, and the report does not call it one.

## Verdict

- T-92 **answers the cap question**: the pilot's 1/18 was the 600k cap, and B0 reaches 4/6 under 2,000,000 tokens.
- It **does not answer "is delegation better for result quality"**: at the 30-step child budget delegated arms pass less (B1 2/6, B2 1/6), and the failures are child budget exhaustion in 12 of 14 child runs. The shipped 60-step configuration has not been benchmarked.
- **Recommendation (T-96):** refreeze a delegated-arm extension with `childMaxSteps: 60` — B1 and B2 × task-a and task-b × 3 repeats = 12 runs, same base/implementation/hidden tests, same 2,000,000 parent cap, B0's T-92 cells kept as the unchanged reference. Expected cost from observed rates ≈ 6M parent tokens plus child tokens. Do not rerun B0 (nothing about it changed) and do not pool this matrix with the pilot.
- If the owner prefers a symmetric 18-run matrix instead, the same refreeze rule applies and the budget is ≈ 8.7M parent tokens from the observed medians.

## Artifacts

- Manifest, dry-run report, verify report: `.dsh/bench/2026-12-07/{manifest.json,dry-run-report.json,verify-report.json}`.
- Per-run evidence: `.dsh/bench/2026-12-07/runs/<runId>/{run.json,transcript.jsonl,transcript.stderr.txt,answer.txt,diff.patch,grade/,logs/,artifacts/}`.
- Aggregates: `.dsh/bench/2026-12-07/{summary.json,REPORT.md,scored-run.log}`.
- Runner: `.dsh/bench/run-bench.mjs` (rebuilt under T-95; dry-run 18 worktrees, verify 4/4, no model invocations before scoring).
