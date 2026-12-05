# 0048 — the harness integration is a delegation backend and a preset, measured against a package-only control

**Contract**

- **Role:** the record that settles how the harness integration is shaped, installed and measured, and what it is not allowed to claim.
- **Mutability:** frozen once accepted; a change of shape is a new record that supersedes it.
- **Read when:** before changing the bridge's mounts, the benchmark's arms, or the wording of any claim about the integration.
- **Update when:** never except by a record that supersedes it.

- **Status:** accepted
- **Date:** 2026-12-05T20:20:00+03:00
- **Decided by:** owner (chat, 2026-12-05), acting on the four-review council recorded in .dsh/council/verdict.md
- **Supersedes:** none

## Context

The owner asked the harness to gain an agent type that runs on smolagents-ts: infer through the harness's model route, act with the harness's tools, and exercise the package's features on real work. Three facts constrained the answer. First, in DeepSeek Harness an agent type is a preset (an @deepseek-ai/dsh-agent-preset row on the roster), while the session loop is owned by dsh-agent-loop, whose AgentFactory has exactly one implementation; replacing it would mean owning session creation, persistence, turn and step flow, cancellation and UI projections (Option C, a fork-level project with no third-party precedent). Second, the supported seam for a foreign runtime is the external SubagentProvider (dsh-subagent-codex is the shipped precedent, about 130 lines plus a patch row), which is a delegation target: the child has no local Session, no step or tool cards, no live transcript, no resume, and its tokens never enter the parent's usage ledger. Third, a benchmark that compares a parent agent doing a task directly with a parent agent delegating to a child changes delegation policy, context, action medium and budget at once, so no outcome can be attributed to the package.

The council also verified feasibility: our plugin can drive ctx.llm.stream directly (the compaction summarizer already does), QuickJS WASM runs on this host, cancellation can reach the guest through the executor's interrupt handler, a plugin can register a tool and a provider without harness source changes, and the tool bridge has real gaps (JSON Schema to zod, name sanitizing, media refs, child tool calls absent from the parent log) that need explicit handling rather than a claim of parity.

## Decision

We build one bridge core and mount it three ways in a private local bundle: a visible smolagents_run tool, an external SubagentProvider named smolagents, and a selectable "Smolagents CodeAgent" preset that routes substantive work through the tool. The child model is the harness route through ctx.llm.stream, so no new credentials exist and both benchmark arms are judged on the same model. v1 is CodeAgent plus QuickJS over text-only prompts, with per-run artifacts (run.json, trace.json, transcript.md) as the audit trail and run limits on steps and tokens; media, reasoning, cost ceilings, resume, Pyodide, a React panel, and a custom main loop are outside v1. Implementation is gated by a headless Step Zero spike (T-88), then a bundle plus install (T-89), then a committed pre-registered benchmark with 2 tasks x 3 arms x 3 repeats whose primary contrast is the package-only arm versus the standard harness arm (T-90). The bundle is installed into a separate smolbench profile first and the live web profile only after tests; the source lives at E:\dsh-plugins\dsh-smolagents. If the real-task test shows the delegation shape missing what is needed, the plan explicitly allows a tuned follow-up or a different solution, decided by a new record.

## Alternatives considered

| Alternative                                                                   | Why it was not chosen                                                                                                                                                                                                                                                                                                      |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Option C: our CodeAgent as the harness session loop**                       | Requires replacing dsh-agent-loop's AgentFactory and reimplementing session creation, persistence, turn/step state, tool scheduling and UI projections; no third-party precedent; multi-week cost. Kept as a separately budgeted possibility only if the owner reaffirms the literal requirement after the real-task test. |
| **Option B alone: only a visible smolagents_run tool, no provider or preset** | Cheaper, but the owner's artifact would not be a selectable agent type in the roster, and the delegation seam already exists and is small once the bridge core exists. The tool still ships in this decision as mount 1 and as the benchmark control.                                                                      |
| **Option D: expose the package as an MCP server and connect it**              | MCP server authoring is a declared project non-goal, and it would put the harness on the client side of a tool connection rather than give it an agent runtime.                                                                                                                                                            |
| **A harness-native fork of dsh-agent-loop**                                   | Same as Option C under another name; the cost is in the lifecycle and UI machinery, not in the CodeAgent itself.                                                                                                                                                                                                           |

## Consequences

**Positive**

- The harness gets a usable way to execute work on smolagents-ts, and the package gets its first real-world workload, without forking the harness.
- The preset is visible in the roster, and the smolagents_run tool leaves a normal call/result pair in the parent transcript, so a session never becomes unauditable.
- The benchmark's package-only arm makes the result attributable to the package loop and not to DSH's delegation policy.
- The bridge is a consumer of documented services; it can be removed by one profile row edit, and no npm package or public API changes.

**Negative / accepted costs**

- The child is opaque: no local Session, no live steps, no resume, no child token line in the parent cost ledger; the artifacts are the only detailed record.
- The model bridge is lossy for reasoning blocks and assistant images; the tool bridge may skip tools whose schemas cannot be converted and its child tool calls never appear as parent tool events.
- The bundle is version-coupled to DSH internals that are documented but private-ish, and a harness restart is needed for host-source edits during development.
- The benchmark is small (18 runs, two tasks, no seed), and its published claim must carry that limitation; hosted-model drift is not controlled beyond repeats and recorded parameters.

## Reversibility

Easy and bounded. Delete the bundle's rows and the dependency from the profile files, restore the timestamped backup, and the profile is as before; nothing in the harness is patched and no npm release exists. A changed shape later is a new decision record superseding this one, not an edit of it.

## Follow-up

- [ ] **T-88** — prove the bridge in a headless Step Zero spike and write the report; owner: lead.
- [ ] **T-89** — build the bundle, tests, preset and install it into smolbench and then the live web profile, with the real-task owner review; owner: lead.
- [ ] **T-90** — commit the pre-registration, run 18 benchmark runs, and write the report with medians, ranges and limits; owner: lead.
- [ ] **If the real-task test exposes a gap** — record it in the phase-3 report and either tune the bridge within this plan or open a new decision to change the solution; owner: lead + owner.
