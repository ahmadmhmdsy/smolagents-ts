# 2026-12-10 — Phase 2 council: a configurable run-limits ceiling without an avoidable hardcode

**Contract**

- **Role:** the council record that revises Phase 2 of
  `docs/plans/2026-12-10-bridge-package-v1-1-plan.md` under the owner's constraint: no hardcode
  unless the process must, and as much configuration/control as possible for the user and the plugin.
- **Mutability:** pinned to the revision it was written at; a later correction is a new dated entry or
  report, never a rewrite.
- **Read when:** implementing the ceiling seam (T-97), reviewing decision 0050, or wiring the plugin
  row.
- **Update when:** a ruling here is superseded; record the supersession, do not edit the history.

- **Status:** done 2026-12-10T15:45+03:00
- **Owner:** lead
- **Authority:** Mode C Qiyas Council, five seats, two rounds. Memos:
  `.dsh/nativebench/2026-12-10/phase2-council/` (`brief.md`, `expert2.md`, `engineer2.md`,
  `engineer-v2.md`, `engineer-v3.md`, `red-team2.md`, `red-team-cross2.md`, `naive-user2.md`,
  `bench2.md`).
- **Inputs pinned:** `packages/core/src/session/budget.ts`, `agent-options.ts`,
  `multi-step-agent.ts`, `monitoring/pricing.ts`, the plugin tree `E:/dsh-plugins/dsh-smolagents`,
  the plan and the three-arm report. No model calls and no bench runs were made by the council.
- **Process note:** the Engineer's first turn stalled; it was interrupted and re-tasked, and its memo
  was written. Round 2 produced engineer-v2, an expert addendum, engineer-v3 (conceding both live
  objections) and the Red Team cross-examination. The Maestro ruling below is the Lead's synthesis;
  dissents are recorded.

## The question

The owner approved Phase 2 but said: **"i do not want any hardcode if possible ( unless the porcess
must be ) and i want to make configure/control as much as possible so we make the user ( or the
plugin ) to be customized when its need"**. The plan as written proposed `limitsCeiling` with only
two fields honoured, a `RUN_LIMITS_HARD_CEILING = 10_000_000` constant, and a 3M row. The council
ruled the exact seam, the layers, the process-must set, and the acceptance.

## Global invariants (Expert, accepted by the room)

1. **Defaults unchanged.** An unconfigured deployment resolves exactly to today's tuple: 100 turns,
   200k output, 1M total, $100 cost. Undefined is byte-identical and pinned by test.
2. **Monotonic clamping.** A request can only tighten; the deployment ceiling is the bound. A caller
   never loosens the deployment value.
3. **Provenance.** The ceiling comes only from deployment code/config, never model-visible input.
4. **Report what ran.** Effective values, the ceiling and the cost-pricing state are echoed in the
   tool result and `run.json`; the echo is the budget the loop enforced, not a local recomputation.
5. **No arbitrary economic hardcode.** The only remaining bounds are representational (positive
   finite safe integers; the micro-USD product); the default lives in the existing exported
   constant. A 10M cap is policy, not process.
6. **Immutability and isolation.** One resolved ceiling per run; two agents with different ceilings do
   not see each other; a caller's budget handle is never mutated in its maxima.
7. **Configurability.** The package option and the plugin row are the layers; no per-call,
   model-visible limits field.

## The debate, condensed

**Round 1.** All five seats rejected the 10M constant. Expert: the seam needs both the third
`resolveBudget` argument (the single clamp site) and `AgentOptions.limitsCeiling` (the only layer the
bridge can set), because `multi-step-agent.ts:819` uses a supplied handle before `resolveBudget`.
Engineer built the change card on the `mediaLimits` precedent (a deployment partial merged over a
default). Red Team attacked the circularity of "the deployment is trusted": the YAML is the user's,
one extra zero is one keystroke, and the only money bound (`maxCostUsd`) is vacuous on an unpriced
route. Naive User rejected per-call limits and demanded one row. Bench demanded the echo come from the
resolved budget and noted a micro-run at the raised ceiling proves the stop moved, not capability.

**Round 2.** Engineer v2 proposed throwing when a supplied handle's maximum exceeds the ceiling.
Expert's material difference: a handle is already a materialized request, the contract says clamp, and
the plan's own concurrent-agents test would fail one agent on construction; a throw turns a safe
deployment tightening into a hard failure. Engineer v3 conceded: run-local `min`, never mutate the
handle, share the counters. Engineer v2 also accepted a plugin refusal for a raised ceiling without
`maxCostUsd`; Expert showed refusal is vacuous on the very route Phase 2 uses (opencode-go is
unpriced in `DEFAULT_PRICE_TABLE`) and would block the raise. Red Team's cross ruled the cost pairing
survives only as a declared price (`AgentOptions.priceTable`, `agent-options.ts:140`, already
exists; the child is built without it at `runner.ts:427-437`), never as a placeholder
`maxCostUsd`. That wiring is a plugin-only follow-up, not a package change.

## Verdict table

| branch | status | Asl (precedent) | 'Illa (cause) | what the objections imposed |
|---|---|---|---|---|
| Deployment-owned field-wise ceiling over the default | **Survived** | `mediaLimits` over `DEFAULT_MEDIA_LIMITS` (`agent-options.ts:81-82`, `multi-step-agent.ts:268`) | a default spares the deployment a value; the blast-radius layer owns policy, code owns validation | defaults unchanged; validation; echo from resolved budget |
| `resolveBudget(..., ceiling?)` + `createBudgetHandle(..., ceiling?)` + `AgentOptions.limitsCeiling` | **Survived** | `clamp(requested, ceiling, field)` already parameterizes the bound (`budget.ts:70-76`) | one clamp site, two ways to reach it | no third layer, no env/global config |
| No arbitrary hard cap (`RUN_LIMITS_HARD_CEILING`) | **Survived** | `spendBudget` needs finiteness, not a value | 10M is policy dressed as process; a legitimate 12M task would need a source edit | representational bounds only; plugin advisory for cost |
| Handle supplied: run-local `min(handle.max, ceiling)` view, shared counters | **Survived** | supplied handle is a materialized request | clamping is the contract; a throw breaks resumed runs and the concurrent test | never mutate maxima; write counters through; echo `clamped` |
| Handle above ceiling throws | **Dropped** | — | new failure path in an additive minor | — |
| Raised ceiling requires a `maxCostUsd` in the package/plugin | **Dropped** | — | vacuous on unpriced routes; blocks Phase 2's own route | advisory `costPricing` echo and warning survive |
| Per-call `limits` on `smolagents_run` | **Dropped** | — | model-visible budget: self-DoS, prompt injection, untraceable stops | one row: `RuntimeConfig.limitsCeiling` |
| `RUN_LIMITS_CEILING` as the documented default | **Survived** | existing export | back-compat anchor | cleared "default, not only value" JSDoc |
| Row 3M | **Dropped** | — | measured finishing arm used 3,081,839 processed | row becomes 4M, config not code |
| Row 4M + raised `maxTurns`/`maxSteps` + wall | **Survived** (config) | — | 60 steps/100 turns bind before 4M | `maxSteps: 120`, `limitsCeiling.maxTurns: 150`, wall 900000 kept |
| `AgentOptions.priceTable` forwarded to the child | **Downgraded** to follow-up | `priceTable` already exists in the package | makes `maxCostUsd` real without a package change | plugin-only, after Phase 2 |

## Step Zero (cheapest falsifying test, offline)

Scripted model at 20 total tokens/turn, deployment ceiling `{maxTotalTokens: 30}`, request
`{maxTotalTokens: 60}`:

| result | action |
|---|---|
| stops at 30, echo ceiling 30, source ceiling | ship |
| stops at 1M | ceiling not threaded — revise |
| stops at 60 | caller loosened the bound — drop |
| no stop past 60 | clamp absent — drop |
| echo differs from resolved budget | fix the echo source before any live run |

## The solution (ready to execute)

**Package `@smolagents-ts/core` 0.3.0 (additive):**

- `resolveLimitsCeiling(overrides?: RunLimits): Required<RunLimits>` — field-wise merge over
  `RUN_LIMITS_CEILING`, validation of every defined field (positive finite safe integer for turns and
  tokens; positive finite USD with a safe micro-USD product for cost), `RangeError` naming the field.
- `resolveBudget(limits?, seed?, ceiling = RUN_LIMITS_CEILING)`; `createBudgetHandle(limits?, seed?,
  ceiling = RUN_LIMITS_CEILING)`; both resolve the ceiling first.
- A supplied handle is wrapped run-locally inside `MultiStepAgent.runBudget` (no public helper): the
view's maxima are `min(handle.max, ceiling)`, its counters are accessors onto the handle's
counters, and the handle's maxima are never written. The plugin echo uses only
`resolveLimitsCeiling`.
- `AgentOptions.limitsCeiling?: RunLimits` (all four fields, deployment-only); the constructor
  resolves it once, so invalid values throw before the first model call; `multi-step-agent.ts:819`
  resolves with it or wraps a supplied handle.
- `RUN_LIMITS_CEILING` unchanged, documented as the default; no new hard-cap constant.
- `RunBudget` unchanged; cost remains optional and unknown-priced runs are never stopped by it.

**Plugin `dsh-smolagents` 1.1.0:**

- `RuntimeConfig.limitsCeiling?: RunLimits` (all four fields), passed to the child as
  `AgentOptions.limitsCeiling`; delete the local `RUN_LIMITS_CEILING` clamp and its import.
- The echo is computed from the pack- The echo is computed from the package resolver: per-limit `{requested, effective, clamped}`, the
applied `limitsCeiling`, `costPricing: 'priced' | 'unknown'`, and versions; the tool result keeps a
compact flat shape; `run.json`, `trace.json` and the failure artifact carry the same object.ing: { maxTotalTokens: 4_000_000, maxTurns: 150,
  maxCostUsd: 100 }`, `maxWallMs: 900000` kept. No refusal for an unpriced route; a warning is logged
  and `costPricing: unknown` is echoed.
- Follow-up (T-105): forward a deployment `priceTable` so `maxCostUsd` becomes real.

**Acceptance:** core `pnpm vitest run --project core`, models suite, typecheck and the public-surface
pin green; the offline Step Zero passes; a live child run echoes effective 4M/150/120 without a
`limitTotalTokens` stop; installed core version + SHA recorded; publish 0.3.0, bump the plugin range,
reinstall, restart.

## Risks and mitigations

- **Spend grows with the ceiling.** Mitigation: 4M/120/150 is one row the owner can lower; the wall
  stays 900 s; default deployments are untouched at 1M; the cost state is echoed.
- **Unpriced route makes `maxCostUsd` vacuous.** Mitigation: `costPricing: unknown` and a warning
  now; `priceTable` forwarding is T-105.
- **A handle view could split counters.** Mitigation: accessors write through; the Step Zero test and
  the concurrent-shared-handle test pin it.
- **Arms become incomparable across ceilings.** Mitigation: every artifact carries the ceiling; no
  pooling; a ceiling change is recorded as a constraint change.
- **The row is one keystroke from a typo.** Mitigation: validation throws before the child starts; the
  echo names the resolved ceiling.

## Dissents recorded

- **Red Team:** wanted the price declaration/refusal now; downgraded to advisory + T-105 by the
  Maestro because the package cannot price a route and the refusal would block Phase 2's own route.
- **Bench:** wanted per-field `source` in the tool result too; the Maestro kept it in `run.json`
  only, to keep the model-visible output compact.
- **Naive User:** accepted; no further dissent.
- **Engineer:** stalled in Round 1; its position is the memo and the v2/v3 revisions.

## First action

Implement the package seam and the offline Step Zero test first, in that order; only then the plugin
enforcement, echo and row.