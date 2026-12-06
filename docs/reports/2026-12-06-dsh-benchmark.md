# T-90 benchmark report — the cap, not the package, decided the comparison

**Contract**

- **Role:** the executed record of the frozen T-90 matrix: 2 tasks × 3 arms × 3 repeats, every run kept, the numbers, the confounds, and the verdict. Measurement plan: `docs/reports/2026-12-06-dsh-benchmark-preregistration.md`.
- **Mutability:** history — dated record; a corrected rerun is a new report.
- **Read when:** quoting any T-90 number, or planning the cap-corrected rerun.

- **Status:** 18/18 runs attempted; **1/18 pass**; the pre-registered parent-token cap bound 10 runs, concentrated in the two control arms — so this is a **pilot, not a measured result**.
- **Dates:** 2026-12-06T19:48–20:42+03:00. **Base:** `bd26cb4`; implementation: `1fd5c17`.
- **Frozen hashes:** pre-registration blob `75fc9fc3…` (commit `9a463e3`), hidden A `bb80819c…`, hidden B `9fdef874…`, runner `3d825038…`, manifest `ba9385d4…`.
- **Manifest:** `.dsh/bench/2026-12-06/manifest.json`; summary: `summary.json`; every run under `runs/<runId>/`.

## Result

| run | arm | task | pass | parent tok | deleg | parent steps | wall |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| B0-task-a-1 | B0 | task-a | FAIL | 625,605 | 0 | 17 | 216s |
| B1-task-a-1 | B1 | task-a | FAIL | 627,982 | 1 | 18 | 518s |
| B2-task-a-1 | B2 | task-a | FAIL | 111,784 | 1 | 5 | 438s |
| B0-task-b-1 | B0 | task-b | FAIL | 632,169 | 0 | 14 | 170s |
| B1-task-b-1 | B1 | task-b | FAIL | 609,021 | 0 | 14 | 149s |
| B2-task-b-1 | B2 | task-b | FAIL | 25,450 | 1 | 2 | 121s |
| B0-task-a-2 | B0 | task-a | FAIL | 627,959 | 0 | 14 | 151s |
| B1-task-a-2 | B1 | task-a | FAIL | 607,450 | 1 | 17 | 251s |
| B2-task-a-2 | B2 | task-a | FAIL | 130,700 | 1 | 8 | 204s |
| B0-task-b-2 | B0 | task-b | FAIL | 618,558 | 0 | 13 | 93s |
| B1-task-b-2 | B1 | task-b | FAIL | 612,038 | 1 | 14 | 210s |
| **B2-task-b-2** | B2 | task-b | **PASS** | 95,406 | 1 | 6 | 1,097s |
| B0-task-a-3 | B0 | task-a | FAIL | 0 | 0 | 1 | 43s |
| B1-task-a-3 | B1 | task-a | FAIL | 0 | 0 | 1 | 30s |
| B2-task-a-3 | B2 | task-a | FAIL | 112,916 | 1 | 5 | 1,019s |
| B0-task-b-3 | B0 | task-b | FAIL | 662,166 | 0 | 15 | 100s |
| B1-task-b-3 | B1 | task-b | FAIL | 601,484 | 1 | 15 | 376s |
| B2-task-b-3 | B2 | task-b | FAIL | 106,431 | 1 | 7 | 198s |

Cells: B0 0/3 + 0/3; B1 0/3 + 0/3; B2 0/3 task-a, **1/3 task-b**. Arms: B0 0/6, B1 0/6, B2 1/6. Overall 1/18 (5.6%).

## What the numbers actually say

- **The cap is the headline, not the arms.** Ten runs hit `parentTokens` (600,000 pre-registered): five of six B0 runs and five of six B1 runs. Their parent contexts reached 600k–662k before the work finished; the two cap-free B0/B1 runs still failed the hidden tests. So **B0 and B1 were cut off by the cap**, while B2's delegation path stayed at 25k–131k parent tokens. The 0/12 B0/B1 result measures cap survival as much as capability, and the B2-vs-B0 contrast is confounded — it must not be quoted as evidence that delegation is better.
- **The single pass is B2/task-b/repeat 2.** The child implemented the per-run executor factory (11 files in `packages/core` + `packages/exec-quickjs`), the hidden tests passed, and the parent used 95k tokens in 6 steps. Repeats 1 and 3 of the same cell failed hidden tests, so even B2 is 1/3 on task-b and 0/3 on task-a.
- **Two runs are unexplained zeros:** B0-task-a-3 and B1-task-a-3 used **0 parent tokens**, one step, and exited non-zero with an empty answer (43 s and 30 s). The runner recorded them as task failures, not infrastructure failures; they look like a harness/transport glitch rather than model work and are kept visible.
- **Child metrics are empty by design:** `childTokensIn/Out = 0` and `childSteps = [0]` in every delegating run. The provider seam has no usage field (decision 0048), so the child's real token cost is not in this table — only its `smolagents_run` artifacts carry it, and the runner did not surface those. The table therefore understates B1/B2 cost and cannot compare delegation cost.
- **Wall time:** B0 median 125 s (range 43–216 s), B1 median 231 s (30–518 s), B2 median 321 s (121–1,097 s). B2's longer wall is dominated by the two ~1,000 s runs that delegated real edits.

## Limits and deviations

- **No seed, hosted route** (`opencode-go/deepseek-v4.1-flash`); provider drift across a 54-minute window is possible.
- **B1 is a preset-equivalent headless composition**, not the Web preset (headless composes no preset registry); the manifest lists the rows. **B2 keeps the standard tool plane** because the child inherits it via `ctx.tools.schemas`; its "no file work" rule is a prompt instruction. Both are deviations from a literal Web-preset arm and were refrozen before any run.
- **Manifest caveat:** the manifest was written before later runner hardening (parser fields, mid-run cap, hidden-name requirement, commit/config gate, safe junction removal); recorded hashes are unchanged and the final dry-run and grading verification used the hardened runner.
- **n = 3 per cell**, binary grading by hidden tests outside the worktree, one machine, one model route. A single pass by one arm is not a result.

## Verdict

The pre-registered exit criterion is met as an **attempt and an honest report**, not as a measurement: all 18 runs were attempted and kept, the numbers are tabulated with medians and ranges, and the verdict is that **neither the B2-vs-B0 nor the B1-vs-B2 contrast can be attributed while the parent-token cap binds the control arms**. The one B2 pass shows the package path *can* complete task-b; it does not show it is better, because B0 was stopped by the cap before it could finish.

**Follow-up (new task, not a patch to this one):** a refrozen rerun with (a) a parent cap sized from the observed B0/B1 need — at least 2,000,000 parent tokens, or a per-step cap instead — and (b) child usage surfaced from the run artifacts so delegation cost is measurable. Until then no headline may cite this matrix.

**Artifacts:** `.dsh/bench/2026-12-06/` — `manifest.json`, `summary.json`, `REPORT.md` (runner handoff), `dry-run-report.json`, `verify/verify-report.json`, `scored-run.log`, and 18 run directories with `run.json`, `transcript.jsonl`, `answer.txt`, `diff.patch`, `grade/grade.json`, plus child artifacts where delegation happened.
