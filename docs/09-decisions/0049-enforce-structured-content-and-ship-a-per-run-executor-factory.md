# 0049 — the two package contracts settle in favour of enforcement and repeatability

**Contract**

- **Role:** the record that settles the two contracts the 2026-12-04 example-parity report left open (gap 9, MCP structured content; gap 8, executor reuse), and fixes the two tasks the DSH benchmark will measure.
- **Mutability:** frozen once accepted; a change is a new record that supersedes it.
- **Read when:** implementing either contract, writing the T-90 pre-registration, or grading the benchmark.
- **Update when:** never except by a record that supersedes it.

- **Status:** accepted
- **Date:** 2026-12-05T23:10:00+03:00
- **Decided by:** owner (chat, 2026-12-05: "accept both recommendations")
- **Supersedes:** none

## Context

The example-parity report left two behavioural questions open, and T-87 is the task that settles them. Gap 9: a tool with `structuredOutput: true` returns the server's `structuredContent` and carries its output schema, but the value is never validated on the normal tool path — a schema-violating object passes through unchanged. Gap 8: `QuickJSExecutor` is documented as one-run-only, so calling `agent.run()` twice fails unless the caller rebuilds the executor and the agent; upstream's agent can run again. Both decide public behaviour, so both need a record, not an implementation comment. The plan also makes these two contracts the two tasks of the T-90 benchmark, which must be frozen before the first scored run.

## Decision

**MCP structured content is validated on the normal tool path.** When a tool is adapted with `structuredOutput: true` and an output schema is present, the adapted tool validates `structuredContent` against that schema before returning it, and a violation fails as a typed tool error named `ToolOutputValidationError` carrying the tool name and the failing value — it is never returned as a successful observation. When no output schema is present, the value passes through unchanged; with `structuredOutput: false` behaviour is unchanged. The pass-through case is documented, not left as a comment claim.

**Executor reuse is first-class through a shipped factory.** The package exports a per-run executor factory (same options as the constructor) and the agents accept it, so a run builds a fresh `QuickJSExecutor` and disposes it at the end; `agent.run()` is repeatable without the caller rebuilding the agent, and each run keeps the one-run sandbox guarantee. A caller that passes a concrete executor instance keeps today's one-run semantics, and a second run under it fails with a named error that tells the caller to use the factory.

**Benchmark consequence.** T-90's two tasks are these two contracts: task A implements and tests `ToolOutputValidationError`; task B implements and tests the per-run factory with a two-run repeatability test. Both tasks are frozen in the T-90 pre-registration, with hidden tests outside the worktree, before the first scored run. T-87 is settled by this record; T-90 is unblocked.

## Alternatives considered

| Alternative                                                          | Why it was not chosen                                                                                                                                                                                                        |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Document structured-content pass-through and keep upstream's laxness | The project's identity is typed seams end to end: a gap should become a named error, not a documented surprise. The parity report itself corrected the overclaiming comment, which shows the comment was never the contract. |
| Validate only when a new opt-in flag is set                          | Adds a second switch beside `structuredOutput` and leaves the default path unenforced; the flag already exists and means "the server returns structured content".                                                            |
| Keep one-run executor semantics and document the rebuild             | Leaves the upstream-parity gap open and pushes a construction chore onto every caller; a factory preserves the sandbox guarantee without that chore.                                                                         |
| Build a reusable executor that clears its realm between runs         | Implies snapshot/clear semantics the QuickJS realm does not promise; a fresh executor per run is simpler to type and to audit.                                                                                               |

## Consequences

- `packages/mcp` gains `ToolOutputValidationError` and the validation step on the normal tool path; its scoped entry documents the no-schema and `structuredOutput: false` pass-through cases.
- `packages/exec-quickjs` and the agent construction path gain a factory; the package's scoped entry replaces "one-run-only, rebuild to reuse" with the factory contract, keeping the instance-passed one-run rule.
- T-87 closes when both tests are green in `pnpm gate`; T-90's pre-registration names task A and task B with hidden tests, caps and hash.
- No harness-facing claim changes: the delegation backend still owns no local Session, and child tokens still stay out of the parent ledger.
