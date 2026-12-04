# 0045 — a budget stop carries the reason alone, and spend is read elsewhere

**Contract**

- **Role:** the record that closes 0027's D-01 sub-choice about what an out-of-budget error carries, in the shape 0.2.0 published.
- **Mutability:** frozen once accepted; a change to the published error shape is a new record.
- **Read when:** throwing or catching `AgentBudgetExceededError`, or reading a run's spend after a budget stop.
- **Update when:** never. A reversal is a new record.

- **Status:** accepted
- **Date:** 2026-12-04T22:30:00+03:00
- **Decided by:** lead, executing review item O-14(a) under the owner's 2026-12-04 delegation to proceed with the recommended owner round
- **Supersedes:** none (it resolves the sub-choice left open by 0027, item D-01)

## Context

0027 decided that a run which runs out of room throws a typed error. Its D-01 sub-choice left open what that error carries: the stop reason alone, or the reason plus the usage snapshot.

0.2.0 shipped the first answer, and it is now a published shape. `AgentBudgetExceededError` carries an optional `reason: LimitStopReason` and nothing else (`packages/core/src/errors.ts:140-164`). The sibling `run.limitReached` event carries `{ reason }` only (`packages/core/src/events.ts:67`), and a throw produces no `RunResult`, so the "result" cannot be the second spend account. A caller who needs spend reads `usage.updated` events or the session snapshot, both of which already carry it.

The comment above the class said the usage snapshot "would be a second account of spend that the event and the result already carry". The premise is false for the result channel: a throw yields no result. The sentence survived because nothing reads a comment, and the 2026-12-04 review found it while verifying the shipped behaviour against the record.

## Decision

1. `AgentBudgetExceededError` carries the resolved `reason` and nothing else. `AgentBudgetExceededOptions.reason` stays optional so an error rebuilt from `AgentErrorInfo` still round-trips, exactly as the class documents.
2. Spend is read from `usage.updated` events and from the session snapshot. The error is a stop signal, not a spend report.
3. The comment at `packages/core/src/errors.ts:145-149` is corrected in the same commit to say what is true: the error carries the reason only, spend reaches a caller through the usage event and the snapshot, and a throw means there is no result to carry it.
4. 0027's decided text stands; this record only resolves its open sub-choice and fixes the stale explanation.

## Alternatives considered

| Alternative                                      | Why it was not chosen                                                                                                                  |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Add a usage snapshot to the error                | It duplicates a value two existing channels already carry, and it changes a shape published hours ago for no reader                    |
| Remove `reason` and make the error carry nothing | The caller then cannot branch on why the run crossed a ceiling without correlating events; 0027:27 chose the typed reason deliberately |
| Leave the stale comment                          | The comment is the only prose a future reader sees beside the class; a false premise there is how the next wrong change gets justified |

## Consequences

**Positive**

- The published shape is confirmed and documented, so an upgrade does not need to change a catch block.
- The comment and the code now agree, and the spend channels are named in one place.

**Negative / accepted costs**

- A caller who wants spend must subscribe to `usage.updated` or read the snapshot; the error alone cannot answer "how much was left".
- Adding a spend report later would be an additive but visible shape change and therefore a new record.

## Reversibility

Moderate. Adding an optional field later is technically additive, but this class is public API in a published release; a new record would have to justify the second account.

## Follow-up

- [x] Correct the comment in `packages/core/src/errors.ts` in the same commit. Owner: lead.
- [x] Round-trip and budget-stop tests already pin the shape (`packages/core/test/errors.test.ts:89-108`, `core-loop-fixes.test.ts:319-327`, `child-report.test.ts:86-95`); no test changes are needed. Owner: lead.
