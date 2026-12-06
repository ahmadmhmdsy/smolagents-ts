# Plan — the smolagents-ts delegation bridge for DeepSeek Harness

**Contract**

- **Role:** the approved build plan for the owner's 2026-12-05 request: let a DeepSeek Harness agent run its work on smolagents-ts, with a pre-registered benchmark that can attribute what the package contributed.
- **Mutability:** live while in_progress. A phase's status and its evidence are updated in place; any scope change is a dated note, never a silent rewrite.
- **Read when:** working T-88, T-89 or T-90, or asking what the harness integration is supposed to be.
- **Update when:** a phase lands, its scope changes, or a premise stops matching the harness checkout or the package tree.

- **Status:** in_progress
- **Owner:** lead
- **Created:** 2026-12-05T20:20:00+03:00
- **Authorized by:** the owner in chat, 2026-12-05: "Approve the recommended option/solution that you recommended, but take into account that after applying and tested on real work or real task, if you found anything that it's missing or lacking or it's not deliver the result we needed, we can tune it or apply another solution on it. So now create/update the plan to apply them, then proceed." That covers the recommended options for shape, inference source, benchmark tasks and budget, install target, and source location (decision 0048), and it explicitly allows a tuned follow-up or a different solution if the real-task test proves the chosen one lacking.

Status values are defined in docs/00-schema.md, the vocabulary authority.

## Goal

A DeepSeek Harness user can select a "Smolagents CodeAgent" preset (or delegate to the smolagents backend from any preset) and watch the harness's own tools and model route execute a real task through smolagents-ts, with every run's steps, tool calls, tokens, transcript and trace on disk; and a pre-registered three-arm benchmark states, with medians, ranges and limits, whether the package loop differs from the harness loop on the same model and task.

## Why now

The owner asked for this integration as the package's first real-world test: a harness agent doing real work on smolagents-ts instead of on the harness's own loop. It is also the honest way to put the package's core features (code-as-action step loop, typed steps, planning, managed agents, run limits, run store, trace export) under a workload we did not write. Decision 0048 records the shape and the limits of the claim.

## Non-goals

- **No replacement of the harness main loop (Option C).** The DSH AgentFactory has one implementation (dsh-agent-loop), and the council found no third-party precedent; a custom factory is a fork-level, multi-week project, not this plan. It is revisited only if the owner restates the literal requirement after the real-task test.
- **No harness source changes.** The bundle is a consumer of documented services: ctx.llm.stream, ctx.tools, ctx.subagents, ctx.approval. If a required capability is missing, the plan stops and reports instead of patching the harness checkout.
- **No live transcript, step cards, resume or child usage ledger for the delegated child.** The external SubagentProvider seam has no channel for them; the run artifacts are the audit trail, and the UI shows a delegation card, start to end.
- **No media or reasoning transfer across the bridge.** v1 is text-only; image/file prompt blocks are refused with a clear diagnostic, and reasoning tokens are not surfaced.
- **No cost ceiling on a hosted route.** RunLimits stops on steps and tokens; a dollar budget needs a price table and stays out of v1.
- **No Pyodide or remote executors, no React inspector panel, no npm publish of the bundle, no MCP server.** Each is a later decision.
- **No benchmark headline before the pre-registration is committed and the runs complete.** A demo may be labelled a demo; it may not be labelled a measurement.

## Approach

One bridge core, three mounts, one private local bundle.

**Bridge core.** HarnessModel implements the package Model over ctx.llm.stream: request messages built from ChatMessage (system text passed as the harness system field; user and assistant turns as harness RequestMessages), text and tool-call deltas accumulated into ChatCompletionChunk, usage mapped with the disjoint inputTokens semantics, finish mapped (stop, length, tool-calls; aborted and error throw the corresponding package error). bridgeTools(parent) reads ctx.tools.schemas(parent), converts each JSON Schema to a package Tool with a sanitized JS-identifier name and a zod schema derived by a small JSON-Schema-to-zod converter (fail-fast skip list for schemas the converter cannot represent, with a visible diagnostic), and executes through ctx.tools.execute with the parent agent and the run signal; rich ContentBlock results are carried into the model turn through the package's attachment path. The runner builds a CodeAgent with the QuickJS executor, RunLimits (steps, tokens), the parent tool set, and a FileRunStore-compatible artifact writer (run.json, trace.json, transcript.md), and maps the RunResult to the consumer's expected shape.

**Mount 1 — smolagents_run tool.** Registered with ctx.tools.register: name, description (stating that child tool calls are not in the parent session log), JSON Schema input (task, optional cwd), output schema and a text renderer. It runs the bridge and returns the final answer plus a compact metrics line and the artifact path. This is the package-only arm's control surface and the visible delegation card.

**Mount 2 — SubagentProvider named smolagents.** Register with ctx.subagents.registerProvider; capabilities are NO_START_CAPABILITIES; inheritsParentContext false; start returns the SubagentRun handle immediately, runs the bridge asynchronously, and dispose aborts the run and waits for quiescence. Result mapping: output is the final assistant text as ContentBlocks, structured only when the caller's outputSchema could be converted and validated, stopReason completed/error/max-tokens/aborted based on the RunResult or thrown package error, diagnostic trimmed to 4096 bytes and free of task text.

**Mount 3 — the preset.** The bundle patch inserts an @deepseek-ai/dsh-agent-preset row named "Smolagents CodeAgent" whose plugin list is the standard composition plus the smolagents tool row and a short routing instruction (use smolagents_run for the substantive work; verify results with the harness's own tools). The preset is the roster-visible agent type; the honest description says the session loop remains the harness and the CodeAgent executes the delegated body.

**Install and rollback.** The bundle is developed and first installed into a separate smolbench profile (copied from the shipped web template) and tested headlessly; only after the spike and unit tests pass does it go into the live web profile, with a timestamped backup of package.json and the bundles list, and one row edit as the rollback. Host source edits require a harness restart; that restart window is announced and taken only when needed.

## Phases

### Phase 1 — Step Zero spike (T-88)

- **Status:** done 2026-12-05T20:58+03:00; evidence `docs/reports/2026-12-05-dsh-step-zero.md`.
- **Deliverable:** a headless spike proving the bridge before bundle code: ctx.llm.stream from our plugin with a streaming CodeAgent run on the configured route; a withInitiator(parent) tool round-trip through ctx.tools.execute with real standard-preset schemas; an approval-gated tool where deny cannot be bypassed from guest code; abort mid-guest-CPU plus dispose reaching quiescence; exactly one delegation call/result pair in the parent log; QuickJS WASM loading from the installed-plugin layout; a tsx import probe (IMPORT_OK) of the plugin path.
- **Files likely affected:** external E:\dsh-plugins\dsh-smolagents (skeleton only), C:\Users\AhmadMhmoud\.dsh\profiles\smolbench, .dsh/spike/**, docs/reports/2026-12-05-dsh-step-zero.md.
- **Exit criterion:** every probe item passes with its raw output captured, or a probe fails and the report says which and what it means for the plan.
- **Verification:** the report records each command, its full output, and the environment (node --version, harness checkout sha, route); console output is copied, not summarized.
- **Outcome:** pass — the streaming CodeAgent returned `bridge-ok` over `ctx.llm.stream` in 2647 ms; 27/27 standard schemas converted and a real tool round-tripped; timeout/abort/dispose are measured; denial cannot be escalated by guest code; plugin import and QuickJS load from the bundle-shaped layout. Caveat for T-89: delegated native calls go through the tools runtime and sandbox but not the parent loop's interactive approval gate, so v1 documents that and never claims otherwise.

### Phase 2 — build the bundle v1 and install it (T-89)

- **Status:** in progress from 2026-12-05T20:58+03:00; v1 built, unit-tested and proven in the installed `smolbench` headless profile on 2026-12-05T21:06+03:00 (`docs/reports/2026-12-05-dsh-smolagents-bundle.md`). The live `web` install is done (`plugin_manager install_bundle`, `applied`), the preset roster is valid after three composition fixes, and the first real GUI task exposed a dropped system-prompt role that is now fixed and re-proven (`docs/reports/2026-12-05-dsh-smolagents-real-task.md`). The fixed build is on disk in both profiles; a DSH restart is required before the owner's real task in the GUI. Phase 3 is in progress.
- **Deliverable:** the private bundle at E:\dsh-plugins\dsh-smolagents with src/index.ts, src/bridge (model, tools, runner, schema converter), cordis.patch.yml (tool row, provider row, preset row), package.json with the dsh.bundle.patch field and dependencies on the published @smolagents-ts 0.2.0 packages, a README with honest capability limits, unit tests with a fake ctx for the model/tool/result mappings, and one real headless run on a task whose output is a file in a scratch directory.
- **Files likely affected:** external plugin directory; docs/reports/2026-12-05-dsh-smolagents-bundle.md; docs/04-tasks.md.
- **Exit criterion:** unit tests pass; the installed smolbench profile loads the bundle and answers a headless task through it; the smolagents_run tool call and its result appear exactly once in the parent transcript; artifacts exist under the run directory; removing the bundle row restores the profile exactly. Met for the host mounting: 7/7 unit tests pass and the installed-profile headless run produced exactly one call/result pair with BRIDGE-INSTALLED-OK, one success child run and its three artifacts. Not yet met for the preset: the smolagents-preset row reports pending (waiting for service: agentPresets) in headless, so preset selection is checked in the web profile in Phase 3; the restore-by-removing-the-row check is deferred to that install.
- **Verification:** the test command and its output (evidence/bundle-tests.txt), the headless run's transcript and artifacts (evidence/headless-bundle-2.jsonl, bundle-run.json, bundle-trace.json, bundle-transcript.md), the smolbench profile package.json (evidence/smolbench-package.json), and the README read back against the code.

### Phase 3 — real-task test and owner review (T-89 close-out)

- **Status:** done on 2026-12-05T22:35+03:00 with the owner's continue. The live GUI preset ran a real task end to end (narrow delegation: 58, 6 steps, card and artifacts); the broad combined task exposed a child fabrication path after a no-results glob, and the fixes (grounding rules, 30-step budget, failure artifacts) pass it headless (12 steps, 8 child tool calls, 58 files / 11,386 lines, parent-verified). The patched-build rerun in the GUI is tracked as T-91. Evidence: `docs/reports/2026-12-05-dsh-smolagents-real-task.md`.
- **Deliverable:** the preset installed in the live web profile is selectable, one real task is run by the owner in this GUI (or a recorded equivalent), and the owner sees the run card, the final answer and the artifacts; the report lists anything the real task exposed as missing, lacking or not delivering the result.
- **Files likely affected:** external plugin; profile web files; docs/reports/2026-12-05-dsh-smolagents-bundle.md.
- **Exit criterion:** the owner either accepts v1 as delivered or names the defects; the defects become either tuning work inside this plan or a new decision to change the solution, per the approval's tuning clause.
- **Verification:** the session id/transcript of the real run and the artifact paths; the owner's verdict recorded in the report and the handoff.

### Phase 4 — pre-register and run the benchmark (T-90)

- **Status:** done 2026-12-06T20:45+03:00 as an executed pilot: 18/18 attempted, 1/18 pass, and the report refuses attribution because the pre-registered parent-token cap bound 10 control-arm runs (T-92 is the cap-corrected rerun). Evidence: `docs/reports/2026-12-06-dsh-benchmark.md`.
- **Deliverable:** a committed pre-registration (tasks, hidden tests, arms, caps, metrics, analysis, artifact layout, hash) before the first scored run; then 2 tasks x 3 arms x 3 repeats = 18 runs with B0 (standard preset direct), B1 (Smolagents preset delegating) and B2 (package-only control: a minimal headless composition whose only instruction is to call smolagents_run once), alternating order, same route and parameters, caps pre-registered; every run kept, including failures and cap exceedances.
- **Files likely affected:** docs/reports/2026-12-05-dsh-benchmark.md and its pre-registration section; .dsh/bench/** for raw artifacts and scratch worktrees; docs/04-tasks.md.
- **Exit criterion:** all 18 runs attempted (or the stop rule fires), the report gives pass@1 per arm with medians and ranges, token/call/step/wall tables, every run's artifact path, the limits (no seed, hosted drift, tool-surface asymmetry), and a verdict that separates B2-vs-B0 from B1-vs-B2.
- **Verification:** the pre-registration hash predates the first run artifact; the report's numbers match the manifest; an independent re-computation of one run's tokens from the transcript; the report states what was not checked.

### Phase 5 — record and close

- **Status:** follows Phase 4.
- **Deliverable:** handoff entry, the task rows closed with evidence, a memory lesson about the harness seam if one is learned, decision 0048 updated only by a superseding record if the real task changed the shape, and a green local gate plus CI on the final commit.
- **Files likely affected:** docs/03-handoff.md, docs/04-tasks.md, docs/05-memory.md and its shard, docs/08-coordination.md, docs/09-decisions/** if superseded, README/demo docs if the integration becomes part of the demo story.
- **Exit criterion:** the context validator reports no new warnings, rotate --check is clean, the gate is green, and the next session can start from the handoff alone.
- **Verification:** python scripts/validate_context.py ., python scripts/rotate.py --check, python scripts/selftest.py, pnpm gate, gh run list on the final sha.

## Risks

| Risk                                                                                  | Impact                                                | Mitigation                                                                                                                                                              | Trigger that means it happened                                              |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Bare-spec runtime resolution fails in the installed plugin (the autocompact incident) | Bridge cannot load in the profile                     | Probe with tsx before writing features; keep runtime imports to node builtins, zod and @smolagents-ts; avoid @deepseek-ai runtime imports                               | IMPORT_FAIL on the installed layout                                         |
| ctx.llm.stream cannot carry tools or usage the way the bridge needs                   | Model bridge unusable, plan stops                     | Step Zero item 1 runs a real streaming call with tools before bundle code                                                                                               | Probe fails and cannot be fixed within a day                                |
| Schema bridge cannot represent most standard-preset tools                             | Degraded prompt or missing tools, invalid benchmark   | Fail-fast skip list with a visible diagnostic; compare the bridged tool set against ctx.tools.schemas in the spike; record the skipped set in every run                 | More than a small minority of tools skipped, or a task needs a skipped tool |
| Nested approval/initiator semantics are broken                                        | Security-relevant: a guest could bypass a user denial | Spike probes approve and deny through a real approval-gated tool; if deny can be bypassed, the plan stops                                                               | Deny returns a tool error to the guest while the tool still ran             |
| Abort or dispose leaves a zombie executor                                             | Hung harness, cost leak                               | QuickJS interrupt handler plus dispose in finally; spike measures quiescence                                                                                            | Process or timer still alive after dispose timeout                          |
| Live-profile install disrupts this session                                            | Owner loses the running session                       | Develop in smolbench; back up both profile files; install live only after tests; one-row rollback                                                                       | The GUI fails to boot after the row edit                                    |
| Benchmark tasks leak answers through the repo docs                                    | Invalid measurement                                   | Frozen tasks with hidden tests outside the worktree; scrub docs/04-tasks.md and the parity report from the bench worktree; record the redaction in the pre-registration | The agent reads a solution spec in the worktree                             |
| 18 runs exceed the token/time budget or variance dominates                            | No defensible number                                  | Pre-registered caps and stop rule; report a pilot or a labelled demo instead of a headline                                                                              | Two consecutive infrastructure failures, or within-arm spread of 2/3        |
| Hosted model drift or route change during the run window                              | Arms not comparable                                   | Record route/model/params per run; interleave arms; report drift if observed                                                                                            | Route or model id differs between runs                                      |

## Rollback

Remove the three bundle rows and the bundle dependency from the profile package.json/bundles list, restore the timestamped backup, restart the harness if a restart was already needed, and delete the external plugin directory if the integration is abandoned. The repo docs record the outcome and decision 0048 is superseded by a new record; no history is rewritten. No npm package was published, so consumers are unaffected.

## Open questions

- [ ] Whether the preset's routing instruction is enough for the harness model to delegate substantive work in one step, or whether the preset needs a stricter system prompt. Blocking? No: Phase 3 tests it on a real task and tunes the prompt.
- [ ] Whether a JSON-Schema-to-zod converter can be written small enough or vendored without a new dependency. Blocking? No: Phase 1 decides between a small local converter and a vendored one; the skip list is the fallback.
- [ ] Whether outputSchema should be advertised in v1 capabilities or refused honestly. Blocking? No: default is refuse with a clear diagnostic unless the spike converts and validates the requested schema.

## Tasks

| Task ID | Phase     | Status          |
| ------- | --------- | --------------- |
| T-88    | Phase 1   | done            |
| T-89    | Phase 2-3 | in progress     |
| T-90    | Phase 4   | blocked by T-89 |

## Notes

The four council reviews behind this plan are in .dsh/council (harness-architect.md, package-architect.md, bench-methodologist.md, red-team.md) with the Maestro synthesis in .dsh/council/verdict.md; they are internal records and stay uncommitted. Decision 0048 is the tracked summary. The first action after this plan is T-88: create the smolbench profile and the plugin skeleton, run the tsx import probe, then step 1 of the spike, and report the raw output before writing feature code.
