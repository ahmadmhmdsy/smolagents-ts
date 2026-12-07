# T-90 pre-registration — the three-arm DSH-vs-package benchmark

**Contract**

- **Role:** the frozen measurement plan for T-90: two tasks, three arms, three repeats, the caps, the grading rule, the metrics and the artifact layout. Runs may start only after this file is committed; every deviation is reported, never patched into the plan after seeing results.
- **Mutability:** frozen once the first scored run starts; a change before then is a new freeze commit and both are reported.
- **Read when:** starting or auditing a T-90 run, or reading the benchmark report.
- **Update when:** never after the first scored run.

- **Status:** frozen (pre-run); **refrozen 2026-12-06T19:12:00+03:00** for the two headless readings below, before any scored run.
- **Date:** 2026-12-06T19:00:00+03:00
- **Authorized by:** decision 0048 (benchmark shape) and decision 0049 (the two tasks), owner-approved 2026-12-05.
- **Base commit:** `bd26cb4` (last commit before the implementation of decision 0049; no worktree may contain that implementation).

## What is measured

The question is **not** whether delegation is faster. It is: when a harness agent works on the same two package tasks, does the smolagents-ts backend (package-only arm) or the delegation preset (smolagents arm) change task success against the plain standard harness? The contrast that isolates the package is **B2 vs B0**; the contrast that isolates the *delegation shape* is **B1 vs B2**. B1 vs B0 is reported but not attributed.

## Tasks (frozen)

Both tasks are implemented against the same base commit and graded by hidden tests outside every worktree.

- **Task A — MCP structured-content validation.** In `packages/mcp`, when a tool is adapted with `structuredOutput: true` and an output schema is present, validate the server's `structuredContent` against that schema on the normal tool path and fail as a typed `ToolOutputValidationError` carrying tool name and value; no schema, missing `structuredContent` and `structuredOutput: false` pass through unchanged. Export the error from the package entry and document the pass-through cases.
- **Task B — per-run executor factory.** In `packages/exec-quickjs` and the agent construction path, export a per-run QuickJS executor factory; agents accept it and build/dispose a fresh executor per run so `agent.run()` succeeds twice in a row with the one-run sandbox guarantee; a concrete executor passed by the caller keeps one-run semantics with a named error naming the factory. Add a two-run test.

Each task's hidden test file is copied into the worktree only for grading, run with the repo's vitest project for the touched package, and removed afterwards. Grading is binary: **pass only if every hidden test in that task passes**; compile errors, missing exports, changed unrelated public surfaces, or a dirty gate outside the task count as fail. A run that reaches the wall or token cap is a fail and is kept.

## Arms (frozen)

| arm | harness | what it does |
| --- | --- | --- |
| **B0** | standard preset, direct | one harness session receives the task prompt and works in the worktree with the standard toolset; no smolagents tool, no delegation |
| **B1** | preset-equivalent smolbench composition | the Standard preset's toolset, same prompt prefix and routing guidance, with the bundle's host-plane `smolagents-run` tool enabled in a headless session (headless composes no preset registry, so the Web preset cannot be selected; this is the closest reproducible equivalent and the manifest lists every row that differs from the Web preset); substantive work is routed through `smolagents_run` once, then the parent verifies and answers |
| **B2** | package-only control | a headless session with the standard tool plane (so the child inherits it through `ctx.tools.schemas`) plus the host-plane `smolagents-run` tool; the prompt says to call `smolagents_run` exactly once with the task text, to perform **no file work itself**, and to answer with the child's result only. Interpretation: all substantive work is done by the package child, not that the parent lacks tools |

**Headless reality, restated for every run.** Headless composes no agent-preset registry, so B1 is a preset-equivalent composition, not the Web preset row; both B1 and B2 keep the standard tool plane mounted because the child inherits its tools from its parent (`ctx.tools.schemas`). The report names this as a deviation from a literal Web-preset arm.

All arms use the same route (`opencode-go` / `deepseek-v4.1-flash`), the same profile-level reasoning effort, and fresh scratch worktrees created from `bd26cb4` under `.dsh/bench/2026-12-06/worktrees/<arm>-<task>-<repeat>`. Arms run in an interleaved order that alternates the three arms within each task, repeats after all three arms of a task have run once; the exact order is recorded in the manifest before the first run.

## Caps and stop rule

- One run = one harness turn that may take up to **45 minutes wall** and **600,000 parent tokens**; the child inside B1/B2 is capped by the bundle at 30 steps and 120 seconds per action.
- A run that hits a cap is stopped and recorded as a fail with its reason; it is not retried.
- Stop rule: if 6 of the first 6 runs fail for infrastructure reasons (missing credentials, worktree creation, harness crash), stop and report the pilot, not a benchmark headline.
- No run is discarded. No rerun replaces a scored run; a rerun is a new repeat only if the pre-registration is refrozen before it.

## Metrics and analysis (frozen)

- Primary: **pass@1 per arm per task** (3 repeats per cell) and **pass@1 per arm over both tasks** (6 runs per arm).
- Secondary per run: parent tokens (input/output/total), child tokens when the arm delegates, number of tool calls, number of child tool calls, steps, wall time, and cap hits.
- Report tables: per-cell pass counts, medians and full ranges per arm; token/call/step/wall tables with medians; every run's artifact path; the exact order.
- Analysis: the report states B2-vs-B0 and B1-vs-B2 differences with their raw counts and ranges, and refuses to call a difference a result when the ranges overlap and n=3; the report says so explicitly.
- Limits to state verbatim: no seed (hosted model), possible provider drift across the window, tool-surface asymmetry (B0 has file tools in the parent, B2 does not), a single machine, n=3, and that B1's child work is not in the parent ledger.

## Artifact layout

`.dsh/bench/2026-12-06/` holds `manifest.json` (order, route, caps, base commit, hidden-test hashes, pre-registration blob hash), `runs/<runId>/transcript.jsonl`, `transcript.stderr.txt`, `answer.txt`, `grade.json`, `diff.patch`, `artifacts/` (the child's run dir when delegated), and `worktrees/` (scratch trees, kept until grading is audited). Hidden tests live in `.dsh/bench/hidden/<task>/` and are copied in at grade time only.

## Freeze

This file's committed blob hash is recorded in `manifest.json` together with the base commit `bd26cb4` and the hidden-test file hashes **before any scored run**. The manifest is written by the runner on its first invocation and refuses to start if it already exists with a different pre-registration hash.
## Amendment 2026-12-07 — T-92 refrozen rerun

This amendment refreezes the matrix for a cap-corrected rerun; every arm, task, repeat, route, prompt, hidden test and grading rule above is unchanged. Only these values change:

- **Run root:** `.dsh/bench/2026-12-07/` (new manifest, worktrees, runs). The 2026-12-06 artifacts stay as the T-90 pilot record and are never pooled with this run.
- **Parent cap:** **2,000,000 parent tokens** per run (was 600,000). Reason: in T-90 ten of the twelve B0/B1 runs hit the 600k cap while B2 stayed at 25k-131k, so the cap, not the arm, decided the contrast.
- **Child caps:** unchanged (30 steps, 120 s per action); the 45-minute wall clock per run is unchanged.
- **Child usage:** for delegated arms the child token usage is read from the run artifacts (run.json), because the provider seam carries no usage; the report labels it as artifact-derived.

The manifest written under the new run root records this file blob hash, the base commit `bd26cb4`, the hidden-test hashes and the exact order before any scored run.
