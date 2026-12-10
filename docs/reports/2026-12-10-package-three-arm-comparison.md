# 2026-12-10 — one package, three rigs: Task A under the raw loop, DSH native, and the bridge

**Contract.** This is a decision record for "how do we wrap, bridge, or expand the
package", not a benchmark. One task, one scored run per arm, the same base commit
(`bd26cb4`), the same route (`opencode-go / deepseek-v4.1-flash`), the same hidden test.
Every number is one sample; no variance claim is made. It exists because the next decision
(route ordinary sub-agent delegation through the package — T-99) needs the mechanisms side by
side, and because the previous session's published arms did not include a package run that
had no harness around it.

## 1. Setup

Task A = the past prodbench task: implement T-90 structured-content validation in
`packages/mcp` (a typed `ToolOutputValidationError` exported from the entry, validation of
`structuredContent` only when an output schema exists, pass-through otherwise). Grading is the
same 7-assertion hidden test for every arm, injected into a clean worktree at `bd26cb4`, run
as `vitest --project mcp`; exit 0 = pass.

| arm | loop | tool plane | model plane | budget |
|---|---|---|---|---|
| **raw package** | `@smolagents-ts` `CodeAgent` (package loop) | 6 hand-written host tools in a ~180-line runner: `read`, `write`, `edit`, `pwsh`, `glob`, `grep`, worktree-contained | `OpenAICompatibleModel`, non-streaming `generate`, **no reasoning field in the adapter**; default capabilities claim tool calls/images/audio | package ceiling `RUN_LIMITS_CEILING.maxTotalTokens` = 1M (shipped) or 5M (diagnostic); `maxSteps` 60 |
| **DSH native** | DSH `ReactLoopAgent` (streamed completion + native tool calls) | 94 tools (preset + host plane: MCP, Agent Teams, `smolagents_run`, …) | DSH route, `reasoningEffort: max`; streaming | no cumulative cap in DSH (the 2M pilot budget is the benchmark runner's) |
| **DSH + bridge** | DSH parent loop `→` `smolagents_run` `→` package `CodeAgent` child | child: the parent's whole plane minus `smolagents_run` (~93 bridged tools, 94 schemas; 4 exercised: `read`, `write`, `edit`, `pwsh`); parent: 96 tools | child model = `HarnessModel`, streaming through `ctx.llm.stream`, **`reasoningEffort` not forwarded** | child: 1M ceiling, `maxSteps` 60, 180 s per action, 600 s wall; parent unforced |

The raw arm is `.dsh/nativebench/2026-12-10/runner.mjs`; it imports the built packages,
gives the agent the bridge's own `DEFAULT_INSTRUCTIONS` text verbatim (so the *action format*
instruction matches the bridge child), plus the worktree sentence, and logs four artifacts:
`run.json`, `trace.json`, `progress.log`, `system-prompt.md`. The Standard and forced arms
are the published 2026-12-09 runs, re-derived and audited in
`.dsh/nativebench/2026-12-10/evidence/`.

**Metric definitions.** "Billed" = fresh (uncached) input + output — the tokens a price list
would charge. "Processed" = cache-inclusive total = input + cache read + output; it is the
sum of every prompt sent, so it measures context re-sending, not work. Package runs report
`inputTokens` cache-inclusive (billed = input − cached + output); DSH sessions report
`inputTokens` as fresh only (billed = input + output). Cache read is computed, not reported
by the package trace. Cache share = cache read / processed. Wall is the runner span for the
raw arm, `turn/start→turn/end` for DSH.

## 2. Mechanism map — who owns what

| responsibility | raw package | DSH native | DSH + bridge |
|---|---|---|---|
| model request / history | package loop: one completion per step, history in `agent.memory` | DSH loop: streamed request per step, history derived from the durable event log | DSH parent owns its history; the package child owns a separate in-memory history |
| action format | fenced JavaScript → QuickJS guest → host tools; `CodeAgent` advertises **no tool schemas** | native tool calls in the response; the loop executes the batch through the tools pipeline | child: same as raw; parent: same as DSH |
| tool plane | whatever the deployment passes in (here a hand-written 6-tool runner) | 94 tools, MCP mounted, Agent Teams, `smolagents_run` | child sees the parent's plane minus `smolagents_run` (~93 tools); parent sees 96 |
| workspace instructions | none auto-loaded; the model must read `AGENTS.md`/READMEs itself | auto-loaded, ~48.4K chars of `AGENTS.md` + skill catalog injected as user-role context | child gets only the package system prompt + custom instructions — no instruction-file injection |
| approvals / sandbox | none — the runner itself confines paths | approval pipeline + sandbox policy | the parent's gate is not on the child path (documented in the bundle README, not re-tested) |
| budget | hard cumulative `RUN_LIMITS_CEILING` (1M) enforced in the loop | per-request `maxTokens` + compaction; cumulative cap is external | child inherits the 1M cumulative cap; parent has none |
| ledger / observability | package `tokenUsage` in `run.json`; per-step `timing` is structurally `null` | every step/call is a durable session event; usage on `assistant/message` | child usage is **outside** the parent ledger by construction; self-reported as text |
| resume / UI / cards | none | session resume, live step cards | one read-only external card; no child steps, no resume |
| where the code runs | the package process | DSH process | DSH process, child in its own session-less run |

The structural point: in the raw arm the package owns the loop, the action format and the
budget, and **nothing else**; every harness service above the loop is missing unless the
deployment rebuilds it. In the bridge arm the package owns only its own child loop and action
format; DSH owns everything else, but the child is invisible to the parent's ledger, cards,
approvals and resume because `SubagentProvider` has no channel to carry them.

## 3. Numbers

| arm | hidden test | wall s | model turns / steps | tool calls | billed | processed | cache share | worktree diff |
|---|---|---|---|---|---|---|---|---|
| **raw, shipped 1M** | **3/7 fail** | 224.0 | 30 action turns (32 steps) | 20 | 102,525 | 965,245 | 89.4% | **0 files** |
| **raw, 5M diagnostic** | **2/7 fail** | **803.9** | 54 action turns | 88 | 136,943 | 3,081,839 | 95.6% | 8 files +144/−8 + changeset |
| **DSH native (Standard)** | **7/7 pass** | 660.5 | 31 steps | 46 | 115,019 | 2,397,899 | 95.2% | 7 files +99/−10 |
| **DSH + bridge (forced)** | **7/7 pass** | 919.6 | 36 parent steps + 27 child turns | 57 + 31 | 195,853 (136,787 + 59,066) | 3,863,565 (2,903,635 + 959,930) | 94.9% | parent + child edits, parent finished |
| DSH + bridge (autonomous) | pass | 231.9 | 25 steps | 45 | 96,412 | 1,634,716 | 94.1% | parent only — **0 child calls**, package unused |
| Creator + PTC (with hidden verifier child) | pass | 811.4 | 32 + 28 | 31 + 27 | 251,056 | 4,334,000 | 94.2% | context row, most expensive |

Base precheck (no changes at `bd26cb4`) is 3/7 fail, so the shipped-cap raw arm moved the
hidden test **not at all**; the 5M arm moved it to 5/7. The first two rows are one run each;
the last four are published runs re-derived from their records (audited, deltas 0).

Per-turn context cost: raw shipped 32.2K processed/turn, child 35.6K, raw 5M 57.1K, Standard
77.4K. The package loop is *cheaper per turn* than the DSH loop; it is the number of turns
that differs (54 vs 31), because it re-reads context instead of receiving injected
instructions.

## 4. What happened, arm by arm

### 4.1 Raw package at the shipped 1M ceiling — dead before the first edit

The model explored: 12 `read`s, 4 `pwsh`, 3 `grep`, 1 `glob`, and **13 of 30 turns died
as `AgentParsingError`** ("No action found in the response"). It never wrote a file; at
32 steps the loop threw `AgentBudgetExceededError: limitTotalTokens`. The worktree was clean,
so the hidden test could only reproduce the base failure. An earlier launch of the same
config with a reasoning extra-body died on a provider `fetch failed` after 3 parsing errors
and is not scored.

### 4.2 Raw package with the ceiling raised to 5M — finishes, but wrong contract

Same runner, same prompt, only `RUN_LIMITS_CEILING.maxTotalTokens` mutated at runtime to
5,000,000 (documented in `run.json.limits.ceilingOverride`; no source change). This time the
model hit **0 parsing errors in 54 turns**, produced 8 changed files +144/−8 (including its
own tests, README/AGENTS updates and a changeset), and called `final_answer`. It ran 13.4
minutes and 3.08M processed tokens.

It still fails the hidden test, for a precise reason: it invented the contract instead of
reusing the package's existing one. The hidden test constructs
`new ToolOutputValidationError(message, toolName, server, value)` and asserts it
`instanceof MCPToolError` with `.name`, `.toolName`, `.server`, `.value`. The raw output
extended `MCPError` with `(message, toolName, value, cause)` and no `server` field — so the
two assertions that test the typed contract fail (5/7 pass). The validation path itself is
correct: "omits a required property, carrying the exact object" passes. A reviewer would say:
it solved the behaviour and missed the type contract.

### 4.3 DSH native Standard — pass

One turn, 31 steps, 30 with tool calls (46 calls), 0 parse failures, 660.5 s, 7 files +99/−10,
7/7 hidden. It received the 9,972-char system prompt plus ~48.4K chars of auto-loaded
`AGENTS.md` and skill catalog as user-role context, 94 tools, and `reasoningEffort: max`.
Compaction never fired (max context ~95K).

### 4.4 DSH + bridge, forced — pass, with the child dying at the same 1M ceiling

The parent spent 267.6 s before the child call, 209.7 s inside it, 442.3 s after it. The
child (27 model turns, 31 calls, 10 `edit` + 2 `write`) **did** produce correct-looking edits
and then died at `limitTotalTokens` at 959,930 processed tokens. The parent then finished
the task itself and passed 7/7. Its header on the failure path is zeroed
(`tokenUsage {0,0,0}`, `timing null` — T-98 reproduces), so the parent ledger
(136,787 billed) understates the arm by the whole child (59,066) unless trace steps are summed.

The autonomous arm is context only: it passed in 232 s without calling the package at all
(0 child calls), i.e. that pass says nothing about the package.

## 5. Findings

**F1 — The raw arm is a different product, not a different configuration.** The package
gives a loop and a code-action executor. A deployment must rebuild the tool plane,
instruction loading, approvals, ledger and session. Here ~180 lines of runner produced a
working loop that still failed a 7-assertion test on a type contract; the harness arm passed.
The package's value is not "a harness", and comparing its raw run to DSH measures harness
services as much as the loop.

**F2 — The 1M ceiling is the binding constraint, for raw and bridge alike.** Both package
runs that got to edit did so at ~0.7–0.96M processed tokens; both were cut at the ceiling
(shipped raw at 224 s with no edits, child at 210 s with edits). The only package run allowed
past it needed **3.08M processed** to finish. So the forced arm's 1/1 is a *parent* pass over
a capped child; it is not evidence that the package can complete Task A at the shipped
budget. T-97's premise is confirmed with a direct measurement, and it needs ~3x headroom, not
a small bump.

**F3 — With headroom, the raw loop solves the behaviour but misses the type contract.**
5/7 hidden assertions pass; the failure is the class hierarchy, constructor arity and missing
`server` field. The package's own repo conventions (and the reference implementation at
`HEAD`) put `ToolOutputValidationError` under `MCPToolError(message, toolName, server, …)`;
the model extended `MCPError` and dropped `server`. A harness-run (Standard) passed. n=1, so
this is a failure mode, not a rate.

**F4 — The action-format mismatch is real, and it is the top technical risk of the bridge.**
`CodeAgent` prompts for a fenced JavaScript block and advertises no tool schemas. This model
answers that prompt with DeepSeek's native tool-call markup (`<｜DSML｜…>`) often enough to
matter: observed 13/30 turns in the shipped raw run, 5/27 in the bridge child, 0/54 in the
5M run, and in a controlled probe 2/4 non-streaming and 4/4 streaming responses contained
the markup. The rate is unstable (provider-side), but when a streak lands it consumes the
budget without progress — it is why the shipped arm never reached an edit. The bridge
inherits this tax inside every delegated child. Mitigation options, cheapest first: convert
recognised native markup into package tool calls; add a one-line repair observation telling
the model the format was wrong (a parse retry that says *why*); or run the bridge child with
`ToolCallingAgent` (native tool calls) when the route is tool-call-tuned — the package
already has that agent class.

**F5 — The harness's context scaffolding is part of its advantage.** Standard started with
~48.4K chars of instruction files + 94 tool schemas; the raw arm started with a 11,095-char
package prompt and had to discover the workspace by reading (12–31 `read`s per run). The
child inherited the parent's ~93-tool plane (its first request was 17.5K fresh tokens of
package prompt + tool descriptions) but got no instruction-file injection; the raw arm had 6
tools and a 2.7K-token first request. The child reached its first edit after ~201K processed
tokens, versus ~682K for the raw 5M run — but n=1 and the samples differ, so this is a
hypothesis (tool-description breadth and model sampling both move it), not an attribution.
The one asymmetry the bridge can close cheaply is instruction injection: the child sees the
tools but not the workspace instruction pack.

**F6 — The package loop is not intrinsically wasteful per step; the task is long.** Processed
per model turn is *lower* than Standard's (32–57K vs 77K). The 3.08M total is 54 turns of an
agent that re-reads rather than receives instructions, plus the parse-error tax in the
shipped run. A fair package-vs-DSH efficiency claim needs the same instruction pack and the
same tool plane on both sides — neither n=1 arm has that.

**F7 — The accounting seam is structural, not a bug you can patch away.** `SubagentProvider`
carries no usage field, so the child's tokens cannot enter the parent ledger; the best the
bridge can do is report them in the tool result (prose). The package's failure path zeroes
the header (T-98) and its per-step `timing` is `null`, so a failed child is invisible twice
over. Any benchmark or routing decision that reads parent `run.json` is wrong by the whole
child.

**F8 — The model plane is degraded on the package path.** Standard ran `reasoningEffort:
max`; the package adapter has no field for it, and the bridge forwards provider/model/
maxTokens but not `reasoningEffort`. `OpenAICompatibleModel` also defaults capabilities to
images/audio/tool-calls `true` whatever the route actually supports. The comparison therefore
flatters DSH on reasoning and could mislead on capability.

## 6. Recommendation — keep the bridge as the seam, expand three package seams, do not wrap
the harness

The question was "wrap, bridge, or expand". On this evidence:

1. **Do not wrap DSH inside the package** (make the package the outer loop and call the
   harness as tools). The loop is not where DSH's value sits — context assembly, instruction
   loading, approvals, ledger, resume and UI are, and those are exactly the services the
   package lacks. Rebuilding them inside the package is rebuilding the harness with a
   different owner. The raw arm demonstrates the cost: a working loop and a failing contract.
2. **Keep `dsh-smolagents` as the integration seam.** It is the only arrangement where the
   package runs *under* DSH and DSH keeps ownership of the session, ledger, approvals and
   cards. It already found real defects (T-98) and the comparison clarifies what it needs.
3. **Expand three seams before routing ordinary sub-agents through it (T-99):**
   - **Action format (F4, highest value):** normalise native tool-call markup into package
     tool calls (or expose a `ToolCallingAgent` mode in the bridge config); add a repair
     observation on parse failure. Success test: forced child completes Task A with no
     `AgentParsingError` turns and finishes under a configured ceiling.
   - **Model seam (F8):** add `reasoningEffort`/provider-options passthrough to the package
     model types and adapters, and forward it in `HarnessModel`; stop defaulting
     capabilities to `true` for a route that does not have them.
   - **Budget + accounting (F2, F7):** make the per-run ceiling a deployment option (T-97)
     and surface it in the child config; on failure, sum step usage and wall into the
     artifact (T-98) and let the bridge return child usage as structured data, not prose.
   Optional fourth, cheap: inject the workspace instruction pack into the child's custom
   instructions (F5). It already has the full tool plane; it is the context that is missing.
4. **Gates.** T-99 stays blocked until those three land and one forced delegation completes
   Task A without hitting a ceiling and passes the hidden test; that run should also carry
   the same instruction pack and tool plane as the raw arm, so the comparison is like-for-like.
   T-96's refrozen benchmark should not include package arms until the format tax is fixed —
   otherwise the benchmark measures model-format mismatch, not delegation quality.

## 7. Limits

- n=1 per arm; no variance. The only repeatable statements are structures (mechanism,
  ledger, ceiling, contract), not rates — the DSML rate already varied 0–43% across runs.
- The raw arm's tool plane is hand-written for this comparison (~180 lines) and its
  instructions are the bridge's `DEFAULT_INSTRUCTIONS` + worktree sentences; it is not a
  shipped example, so its numbers describe what the package supports, not what a user gets.
- The Standard arm was not a bare preset: the web profile's host plane added MCP, Agent
  Teams, `ralph`, `smolagents_run` (never called), and ~48.4K chars of injected instructions.
  The correct reading of the Standard numbers is "the shipped web profile", not "the minimal
  harness".
- The package adapter's `inputTokens` is cache-inclusive while DSH's is fresh-only; all
  figures above use the stated convention. No dollar price is claimed (cache is billed at a
  1/10 proxy only where the pilot says so).
- The bridge child's wall is parent-observed (209.7 s); the child artifact keeps no timing.
- Approval-gate behaviour on the child path was not re-tested (documented only).
- The raw 5M run and the shipped 1M run are different samples; the clean parse run is not
  the same run with a bigger budget, so the "3.08M to finish" figure includes model luck.

## 8. Artifacts

| path | holds |
|---|---|
| `.dsh/nativebench/2026-12-10/runner.mjs` | the raw-arm runner (package-only loop, 6 host tools) |
| `.dsh/prodbench/2026-12-09/raw/run-2026-12-10T04-48-52-744Z/` | shipped 1M arm: `run.json`, `trace.json`, system prompt, progress log |
| `.dsh/prodbench/2026-12-09/raw-uncapped/run-2026-12-10T04-53-00-089Z/` | 5M diagnostic arm (same files; `limits.ceilingOverride`) |
| `.dsh/prodbench/2026-12-09/raw/grade-*.json`, `raw-uncapped/grade-*.json` | hidden-test grades for both raw arms |
| `.dsh/nativebench/2026-12-10/evidence/` | audited 2026-12-09 arms, prompts, tool schemas, caveats |
| `.dsh/nativebench/2026-12-10/memos/` | package and DSH anatomy memos (path:line claims) |
