# 0050 — a deployment sets the run-limits ceiling; the package keeps no arbitrary hard cap

**Contract**

- **Role:** the record that settles how a deployment may raise the package's run-limits ceiling, why
  no absolute cap constant ships, and what the "process must" set is.
- **Mutability:** frozen once accepted; a change is a new record that supersedes it.
- **Read when:** implementing or reviewing the ceiling seam (T-97), the plugin `limitsCeiling` row,
  or the Phase 3 child-attributed gate.
- **Update when:** never except by a record that supersedes it.

- **Status:** accepted
- **Date:** 2026-12-10T15:45:00+03:00
- **Decided by:** owner (chat, 2026-12-10: approved Phase 2 with "i do not want any hardcode if
  possible ( unless the porcess must be ) and ... configure/control as much as possible") after the
  Mode C council ruling in `docs/reports/2026-12-10-phase2-ceiling-council.md`.
- **Supersedes:** the Phase 2 design text of `docs/plans/2026-12-10-bridge-package-v1-1-plan.md`
  where it required a 10M hard cap and only two overridable fields.

## Context

The package clamps every run to one process-global `RUN_LIMITS_CEILING` (1M total tokens, 100 turns,
200k output, $100). The three-arm comparison showed the binding constraint: a raw Task A run died
`limitTotalTokens` at 1M with no file changed, while the same runner finished at a raised ceiling
(3,081,839 processed tokens). The Phase 2 plan proposed a deployment option but reintroduced an
avoidable hardcode — `RUN_LIMITS_HARD_CEILING = 10_000_000` — and honoured only two fields. The owner
vetoed the hardcode and asked for maximum configuration. The council ruled that the ceiling is
deployment policy, the package owns validation and arithmetic, and the only hard values left are
representational.

## Decision

**The ceiling is a deployment value, merged field-wise over the documented default.** The package
exports `resolveLimitsCeiling(overrides?: RunLimits): Required<RunLimits>` (field-wise merge over
`RUN_LIMITS_CEILING`, validation, `RangeError` naming the field), and
`resolveBudget(limits?, seed?, ceiling = RUN_LIMITS_CEILING)` / `createBudgetHandle(limits?, seed?,
ceiling = RUN_LIMITS_CEILING)` resolve through it. `AgentOptions.limitsCeiling?: RunLimits` is the
deployment declaration; it is resolved once in the constructor, so an invalid value throws before the
first model call. All four fields are overridable; an omitted field keeps the default. A caller's
request is always clamped by the deployment ceiling and can never loosen it.

**A supplied budget handle is clamped run-locally, never rejected or mutated.** The run wraps the
handle in a view whose maxima are `min(handle.max, ceiling)` and whose counters are accessors onto the
handle's own counters; the handle's maxima are not written, so shared accounting survives and a
resumed run continues its spend. The stale-handle case ends as a limit result, not a construction
failure, and the clamp is echoed.

**No arbitrary hard cap ships.** The 10M constant is not added. The remaining bounds are
representational — positive finite safe integers and a safe micro-USD product — plus the default itself
(`RUN_LIMITS_CEILING`), which stays exported and unchanged as the documented default, not as the only
possible value. A deployment that wants 12M writes 12M in its own config; the package does not
second-guess the deployment's policy.

**Cost remains optional and honest.** The package adds no rule pairing a raised token ceiling with a
cost ceiling: it cannot price a route, and an unpriced model is never stopped by a cost limit. The
plugin is the layer that can price a route: it echoes `costPricing: 'priced' | 'unknown'` and warns
when a raised ceiling meets an unpriced route. Forwarding a deployment `priceTable`
(`AgentOptions.priceTable` already exists) is follow-up T-105, not part of this record.

**The plugin row is the user's control; there is no model-visible per-call limits field.**
`RuntimeConfig.limitsCeiling` (all four fields) is passed to the child and echoed from the package
resolver; the plugin no longer computes limits against the package constant. The row becomes
`maxSteps: 120`, `limitsCeiling: { maxTotalTokens: 4_000_000, maxTurns: 150, maxCostUsd: 100 }`,
`maxWallMs: 900000` kept. 4M is configuration chosen from the measured 3,081,839-token finishing run,
not a package constant; 3M is rejected because it re-hits that wall.

**Process musts (the only hard rules).** Defaults unchanged and pinned; monotonic clamping; provenance
from deployment code/config only; validation with a named error; echo of the resolved values and the
cost state; immutability per run and isolation between agents; handle counters shared, maxima never
mutated; no write to `RUN_LIMITS_CEILING`.

## Alternatives considered

| Alternative                                                                                  | Why it was not chosen                                                                                                                                                                                                               |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plan as written: `limitsCeiling`, two fields, `RUN_LIMITS_HARD_CEILING = 10_000_000`, 3M row | Reinstates the avoidable hardcode the owner vetoed; 10M is underived from any price/wall model; a legitimate 12M task needs a source edit; two-field limit leaves turns/output stops at 10M; 3M re-hits the measured 3,081,839 wall |
| No ceiling parameter; keep the 1M constant                                                   | T-97 stays blocked; the delegated arm cannot be measured at the ceiling the evidence requires                                                                                                                                       |
| Throw when a supplied handle exceeds the ceiling                                             | A handle is a materialized request; the contract says clamp. A throw turns a deployment tightening into a hard failure, breaks resumed runs and the plan's own concurrent-agents test                                               |
| Require a cost ceiling whenever tokens are raised                                            | Vacuous on unpriced routes (the very route Phase 2 uses), blocks the raise, and forces a deployment to invent a price — a proxy sold as a quote                                                                                     |
| Per-call `limits` on `smolagents_run`                                                        | Model-visible budget: self-DoS, prompt-injection surface, untraceable stops, three precedence layers                                                                                                                                |
| Mutable global / environment variable ceiling                                                | Breaks immutability and isolation; a global write is what the 5M diagnostic had to do                                                                                                                                               |
| Make `maxTurns`/`maxOutputTokens` non-overridable                                            | Against the owner's "configure as much as possible"; no process reason to hold them at 100/200k                                                                                                                                     |

## Consequences

- `@smolagents-ts/core` gains two exports (`resolveLimitsCeiling`, and the internal
  `clampHandleToCeiling` from the budget module), one agent option, and the third arguments on
  `resolveBudget`/`createBudgetHandle`; public-surface pin updated; 0.3.0 is additive.
- The plugin deletes its local constant clamp, enforces `limitsCeiling`, and echoes the resolved
  budget; its version moves to 1.1.0 and its core range to `^0.3.0`.
- Every future run artifact names the effective ceiling, so arms with different ceilings are never
  pooled and a stop is attributable.
- Phase 2's acceptance is the offline Step Zero plus a live child run echoing 4M/150/120 without a
  `limitTotalTokens` stop; Phase 3 may then use the seam.
- T-105 (price table forwarding) is opened as the cost follow-up.
