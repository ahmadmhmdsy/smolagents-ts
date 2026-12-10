# Report — 0.4.0 condensation policy implemented offline

**Contract**

- **Role:** the completion record for T-106: what the approved 0.4.0 condensation policy is, what the
  implementation changed, and what the offline evidence proves. Design and comparison:
  `docs/reports/2026-12-10-condensation-comparison-council.md`; plan:
  `docs/plans/2026-12-10-bridge-package-v1-1-plan.md` Phase 5.
- **Mutability:** history pinned to this revision; the guide is the live answer.
- **Read when:** reviewing or releasing 0.4.0, or wiring T-107.
- **Update when:** never for this revision; a later release records its own report.

- **Date:** 2026-12-10
- **Owner gate:** the owner approved all seven default decisions in the council report ("approve,
  go"). No release, reinstall, provider call or paid A/B was performed — those need a separate yes.
- **Base:** `@smolagents-ts/core` 0.3.0 published and immutable; plugin 1.1.0; local worktree.

## What shipped in the worktree

Additive public surface, all optional; an omitted `condensation` is unchanged:

- **Triggers** — `trigger.softLimitTokens`/`hardLimitTokens`, or `softRatio`/`hardRatio` resolved
  against `trigger.windowTokens` or the declared `ModelCapabilities.contextWindow`, minus
  `reserveOutputTokens`. A ratio with no window is a construction `RangeError`; the package has no
  default window. The legacy `softLimit`/`hardLimit` still resolve to the same thresholds.
- **Retention** — `retain.keepRecentSteps` and `retain.tailTokens` select whole action steps only; the
  tail floor never splits a step, so a tool call and its result stay together.
- **Summary** — deterministic digest by default when a policy is given, `summary.kind: "model"` for
  one bounded checkpoint request, or the caller's `summarize`. `CondensationSummary` may be a string or
  `{text, usage}`.
- **Economics** — `maxCompactionsPerRun` (default 8), `minStepsBetween` (1), `minRemainingSteps` (0),
  `payoff: "none"|"token"|"cost"` (token) with `payoffRatio` (2). The soft line respects every guard;
  the hard line is a safety line that bypasses the payoff gate and, after the attempt cap, lands a
  local zero-cost summary instead of leaving the prompt over the ceiling.
- **Accounting** — a returned usage enters `context.usage` exactly once, is spent against
  `RunBudget` before the next call, is stored on `CondensationStep.tokenUsage`, and is reported as
  `RunResult.condensations {count, usage, usageUnknown, cost?, costBasis}`. A local summary is known
  zero; an unreported caller summary is unknown, with no invented cost.
- **Events** — `memory.condensed` carries `stepIndex`, both size estimates, `summaryTokens` and
  `usage`; `memory.condensationSkipped` carries a reason (`compactions`, `interval`, `remaining`,
  `space`, `payoff`, `unknownCost`, `summarizer`, `limit`).
- **Archive seam** — `CondensationArchiver` runs after the guards and before the projection lands; a
  throwing archiver logs a warning and the projection still lands. Core remains isomorphic: no
  filesystem, no Node builtin.

The policy is resolved and validated at construction in
`packages/core/src/agent/condensation.ts`; the loop calls it from
`packages/core/src/agent/multi-step-agent.ts`.

## Evidence

| check | command | result |
| --- | --- | --- |
| full core suite | `pnpm vitest run --project core` | 73 files, 866 tests passed |
| workspace types | `pnpm typecheck` | 25 of 25 projects passed |
| policy tests | `pnpm vitest run --project core packages/core/test/condensation-policy.test.ts` | 27 tests passed |
| legacy parity | `packages/core/test/condensation.test.ts` | 6 tests passed unchanged |
| events | `packages/core/test/events.test.ts` | 30 declared types covered |
| Step Zero v2 | `pnpm exec vitest run --config .dsh/nativebench/2026-12-10/condensation-council/bench/vitest.config.ts` | 3 files, 12 tests passed offline |

Step Zero v2 (`bench/step-zero-v2.test.ts`, `bench/results-v2.json`) is simulated: the local model
reports `ceil(chars/4)`, so no provider number is claimed. It records:

- **V1 accounting closure** — the run and budget equal main plus summarizer exactly; the old seam is
  cited beside it from `bench/results.json` E3 (invisible spend, ~48% under-report in that scenario).
- **V2 built-in model summary** — the policy's own summary turn is included in the run total and
  `condensations.usage`.
- **V3 payoff gate** — an 11,000-token summary against a small saving is refused with reason
  `payoff`, yet its spend is still counted; the same policy with `payoff: "none"` lands it.
- **V4 trigger and retention** — a 0.3 ratio resolves from a declared 1,000-token window to 270 and
  lands three soft condensations; the tail floor forgets fewer steps than the same limit without it.
- **V5 unknown spend** — a string-only summary yields `usageUnknown: true`, `costBasis: "unknown"`
  and no `cost`.
- **V6 legacy parity** — the 0.3.0 shape keeps its count-only summaries and exact limits, cuts
  simulated payload (11,584 → 6,538 tokens), and reports a known zero condensation spend.

## Not done, and why

- **Release, reinstall, bridge wiring** — T-107 waits on a published 0.4.0 and a separate owner yes.
  The bridge child (`runner.ts:474-485`) still builds without `condensation`.
- **Paid A/B** — no provider-measured saving, summary fidelity or cache behavior was measured. The
  Step Zero numbers are simulated arithmetic and are labelled as such.
- **Tool-result splitting and rolling summaries** — deferred to 0.5.0; whole-step forgetting is the
  0.4.0 contract.
- **Filesystem archive and recall** — plugin/consumer work after the archive seam; core ships none.

## Where to read next

- Live usage: `docs/guides/condensation-budget.md`
- Contract tests: `packages/core/test/condensation-policy.test.ts`
- Design and comparison: `docs/reports/2026-12-10-condensation-comparison-council.md`
