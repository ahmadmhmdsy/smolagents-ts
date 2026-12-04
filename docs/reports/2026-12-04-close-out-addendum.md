# Close-out addendum — the 2026-12-04 remaining-work review

**Contract**
- **Role:** the closing record of the 2026-12-04 review: what each track delivered, the evidence, and what the owner still holds.
- **Mutability:** frozen once the effort closes. A later change is a new record.
- **Read when:** asking "is the 2026-12-04 review finished?" or picking up its residuals.
- **Update when:** never; append a new record.

The plan that executed it is `docs/plans/2026-12-04-finish-0.2.0-plan.md`; the review is
`docs/reports/2026-12-04-remaining-work-review.md`. This record is written at the final
commit of that plan.

## State at close

0.2.0 was published on 2026-12-04T16:16+03:00 for all thirteen names, with tags and a
GitHub release, from a commit whose local gate and CI were green. The four tracks the
owner approved landed: release blockers and publish (phases 1-2), pack truth (phase 3),
durability and security residuals (phase 4), adoption surface (phase 5). The final gate on
the closing tree is exit 0 with 1698 tests passing and 7 skipped; the validator reports 0
errors and 23 warnings (down from 28); `rotate --check` and the 33-test selftest are clean.

## Evidence by track

| track | landing | evidence |
|---|---|---|
| release blockers | `ws` override, clean tree, Pyodide timeout, four-job `ci:check`, changesets | `pnpm audit --prod` clean; `pnpm ci:check` prints the four-job assertion |
| publish | thirteen names at their computed versions, tags, GitHub release | publish output in `.superpowers/publish-0.2.0.log`; `npm view` 0.2.0 (ten) and patches (three); consumer install with 146 exports; release note `docs/reports/2026-12-04-0.2.0-release-note.md` |
| pack truth | D-01 to D-14, Q-08, Q-09, Q-12 | `docs/reports/2026-12-04-context-pack-truth-pass.md`; validator 0/23; decisions 0042 and 0043 |
| durability and security | format gate, coverage, bundle ratchet, SSRF DNS pinning, hosted-tool refusal, digest cadence | 12-stage gate; 90.27% statements; core 59.6 KiB gzip; tools 62 tests incl. rebinding; approval 12 tests; gate log `.dsh/gate-2026-12-04-close.txt` |
| adoption | API reference, five guides, migration page, community files, README refresh, baseline | `pnpm docs:api` 626 pages inside `site:build`; docs-site 25 tests and 259-page build; `docs/reports/2026-12-04-adoption-baseline.md` |

## Owner-gated, not done

- **T-70:** the live E2B path still needs an `E2B_API_KEY`. Q-05's live-backend evidence
  rides on it.
- **External announcement:** the HF blog draft, the upstream #1998 comment, social posts
  and the 0.2.0 announcement need a fresh owner yes (O-15). The migration guide and the
  baseline are ready for them.
- **Repo settings:** Issues on so the new templates render, Security tab for the
  vulnerability-reporting link, homepage/topics, branch protection (O-10).
- **Decisions:** O-14 (decision 0027's sub-choice, 0005's React line, 0002's baseline
  after 2026-12-09) and O-08 (AGENTS.md's "attribution is frozen" vs the live file).
- **Q-13's remaining half:** branch and tag cleanup on the remote, and only the owner can
  change repository settings.

## Deliberately deferred

- **Tree-wide formatting:** 406 tracked files still differ from the new Prettier config.
  Formatting them during release closure would have collided with the three writers and
  produced a whitespace-only diff of the whole repository; `.prettierignore` names the
  deferred scope and `docs/10-runbooks/gate.md` records the ratchet policy.
- **A-03 (site split), A-06 (Next.js quickstart), A-07 (comparison page):** A-03 needs an
  information-architecture decision after the API reference is live; A-06 needs a
  dependency install; A-07 was downgraded by the review and nothing in it is benchmarked.
- **Coverage threshold:** measured only, per O-16; branches are at 81.90%, below the
  design's 80% floor on statements/functions/lines but not on branches.
- **Bundle target:** core is 59.6 KiB gzip, a 6x miss against the design's "<10 kB
  min+gzip excluding zod"; recorded as a residual rather than hidden by the ratchet.

## Limits of this record

The closing gate ran locally on Windows; CI is the authority for the three Node versions,
the runtime matrix and the Windows job. No live model-provider call, no Docker run and no
browser Pyodide run were made in this pass beyond the tests the gate carries.

## Closing verification

- **CI**, run 47357006486 on commit 6faca65: green — gate on Node 22, 24 and 26, the
  runtime matrix (node/bun/deno), the Windows job and the production audit.
- **context**, run 47357005837 on 6faca65: green.
- **Pages**, run 47357581162 on 6faca65: green.
- **Local gate**, `.dsh/gate-2026-12-04-close.txt`: exit 0 — `format:check`, 1698 tests
  passed / 7 skipped, build, publint, attw, 13-tarball pack smoke, the 259-page docs site
  and 626 typedoc pages.
- The record commit that closes T-82 is docs-only; it changes no source or gate file.

## Correction — 2026-12-04T18:55+03:00

The "Limits of this record" section said no E2B run was made. After it was written the
owner supplied `e2b_token`, and the live E2B path ran: five checks ok, 2776 ms, exit 0,
after the first run exposed a chunked-output parsing defect that was fixed in
`packages/exec-remote/src/backends/e2b.ts`. The handoff entry of 18:55 and
`docs/10-runbooks/exec-remote-live-backends.md` carry the run; `.changeset/` carries the
patch to be released as 0.2.1.
