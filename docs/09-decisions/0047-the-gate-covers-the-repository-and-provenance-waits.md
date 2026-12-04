# 0047 — the gate covers the repository, ratchets the bundle, and provenance waits for a non-owner publish

**Contract**

- **Role:** the record that settles the four gate-scope questions in the 2026-12-04 review's O-16, including the conditions under which npm provenance is adopted.
- **Mutability:** frozen once accepted; loosening a floor or widening an exemption is a new record.
- **Read when:** changing a coverage floor, the bundle ceiling, the Prettier scope, or the publish path.
- **Update when:** never except by a record that supersedes one item.

- **Status:** accepted
- **Date:** 2026-12-04T22:30:00+03:00
- **Decided by:** lead, executing review item O-16 under the owner's 2026-12-04 delegation to proceed with the recommended owner round
- **Supersedes:** none (the design record's deferred gate items are errata'd, not rewritten)

## Context

The 2026-12-04 review left four gate questions open. Each was a small permanent addition, and each had a different reason to wait:

1. **Coverage** was measured, not enforced. `pnpm coverage` produced statements 90.27%, branches 81.90%, functions 94.64%, lines 91.45% over `core` on 2026-12-04, and nothing failed when a number fell.
2. **Bundle size** was printed and bounded loosely at 72 KiB gzip on the packed core entry (measured 59.6 KiB, not minified). The v1 design record still carried a pre-implementation "`<10 kB` min+gzip excluding Zod" target that was never measured or reached; no live document repeated it, but the stale record could seed a false claim.
3. **Prettier** covered only the surfaces the 0.2.0 change owned, with a documented tree-wide pass deferred "until after release closure". Release closure happened on 2026-12-04.
4. **Provenance** was absent: publishing is manual with a token, no publish workflow exists, and the review suspended A-08 rather than scheduling it.

## Decision

1. **Coverage is enforced.** `pnpm coverage` runs over `core` immediately after `pnpm test` in the gate, with floors of **89 statements, 80 branches, 93 functions, 90 lines**. The measured 2026-12-04 values sit about a point above each floor, so an ordinary change lands and a real regression fails. Dropping a floor is a new record.
2. **The bundle claim is corrected and ratcheted.** `scripts/pack-smoke.mjs` moves its core-gzip ceiling from 72 KiB to **64 KiB**, keeping about 7% headroom over the measured 59.6 KiB. The design record's deferred items 8–9 and risk R4 receive a dated erratum: the `<10 kB` target was never measured or reached, the live bound is the ratchet, and no document may present `<10 kB` as a shipped or shippable claim. Revisiting the target is its own decision.
3. **Formatting covers the repository.** The deferred pass is completed now, in whitespace-only commits, and `format:check` becomes `prettier --check .` over the whole tree. `.prettierignore` keeps only generated or vendored trees, the frozen surfaces the router protects, the one byte-compared pair — the fixture and its guide, `docs/guides/where-behaviour-belongs.md` — where the comparison owns both files' bytes, and `docs/08-coordination.md`, whose byte-capped claims region would exceed its 2048-byte budget under Prettier's table padding. The deferred-tree block in `.prettierignore` is deleted.
4. **Provenance is deferred, pre-registered.** Publishing stays manual and unprovenanced for now. The trigger is the **first publish by anyone other than the owner**; before that publish, the release path gains a `workflow_dispatch`-only `publish.yml` that uses npm trusted publishing (OIDC, `id-token: write`, no token secret, no automatic publish, a recorded run). Accepted loss: the 0.2.0 artifacts were published with a token and **cannot be retro-attested**; any future first run under OIDC starts a new, provable chain. This item depends on A-08, which stays suspended.

## Alternatives considered

| Alternative                                      | Why it was not chosen                                                                                                                                                                                  |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Keep coverage measured only                      | The review's exact finding: a number printed but never bounded regresses silently; every subsequent change would be measured against nothing                                                           |
| Set floors at the measured values                | A single unrelated refactor would red the gate for no behavioural reason; the point of headroom keeps the gate credible                                                                                |
| Tighten the bundle to the design's 10 kB         | It was never measured by the shipped artifact's method (minified vs unminified), and no live claim depends on it; chasing it would change what is measured rather than what is claimed                 |
| Leave the tree-wide Prettier pass deferred       | Its deferral condition — release closure — is met; a gate that deliberately skips most of the tree keeps the gap the review named                                                                      |
| Add provenance now, before any non-owner publish | No publish workflow exists yet, manual token publishing is the current path, and the review suspended A-08; writing the workflow now would be untested infrastructure for a trigger that has not fired |
| Keep the old ceiling and print a warning         | A warning beside a printed size is the same unmeasured number the review rejected                                                                                                                      |

## Consequences

**Positive**

- Four review residuals close with one record, and each lands as a check that can fail.
- A future reader finds the bundle correction next to the target it corrects, and the provenance trigger written before it fires.

**Negative / accepted costs**

- The gate gets slower by one coverage run and one whole-tree Prettier check.
- The formatting pass touches hundreds of files at once; the commits are whitespace-only so the diff is reviewable, but a long-lived branch would conflict.
- The 64 KiB ceiling can be raised only with a record that explains the growth.
- Provenance remains absent for 0.2.0 and for any manual publish; that loss is accepted here rather than discovered later.

## Reversibility

Easy for the formatting scope and the coverage floors (a new record plus an edit). Moderate for the bundle ceiling (lowering it later is a tightening and cheap; raising it needs a record). Provenance is additive when it lands: a new workflow does not change the packages.

## Follow-up

- [x] `vitest.config.ts` gains the coverage thresholds; `scripts/pack-smoke.mjs` gains the 64 KiB ratchet; the design record gains the errata. Owner: lead, same commit.
- [x] `.prettierignore` and the `format`/`format:check` scripts widen to the repository, and the whitespace pass is committed in reviewable groups. Owner: lead.
- [ ] When a non-owner publish becomes possible, write the OIDC `publish.yml` and run it once on a throwaway package before the first real release. Owner: whoever publishes.
