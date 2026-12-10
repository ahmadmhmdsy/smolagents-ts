# 04 — Tasks (live status)

**Contract**

- **Role:** the current truth about what is being worked on.
- **Mutability:** **rewritten in place.** This is the one document where editing
  history is correct — the table always shows the present.
- **Read when:** session start.
- **Update when:** a task starts, finishes, changes owner, or becomes gated.

**Statuses:** pending | in_progress | blocked | done.
**Blocked always names its gate.** A task waiting on a user decision is blocked,
not in_progress.

---

## Columns

| Column   | Meaning                                                                       |
| -------- | ----------------------------------------------------------------------------- |
| id       | stable identifier; never reused                                               |
| title    | what it delivers, in one line                                                 |
| status   | the task's workflow state — `docs/00-schema.md` owns the values               |
| owner    | who is accountable right now                                                  |
| scope    | the paths this task may modify — required when more than one writer is active |
| gate     | what unblocks it, or the immediate next step                                  |
| evidence | the artifact that proves the status — required for done                       |

**Evidence rule:** a row marked done with an empty Evidence cell is not done.
Cite the command, file, or run that proves it.

**Pre-registration rule:** write the acceptance criterion before starting work
that is expensive or hard to reverse. A criterion invented afterwards is not a
criterion.

## Now

Only `Now` and `Blocked` rows stay inline. Completed rows move verbatim to
`docs/tasks/archive-2026.md`; rotation moves, it never deletes. The column order
is fixed by `_templates/task-row.md`, so a row can be copied from that form.

<!-- rotate:begin -->

| id   | title                                                                   | status  | owner | scope                              | gate                                                                                                                                                                                      | evidence                                                                                                                                                     |
| ---- | ----------------------------------------------------------------------- | ------- | ----- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| T-85 | publish the announcement and apply the repo settings the owner owes     | blocked | owner | `docs/reports/**`                  | owner accounts plus a fresh yes for the post and blog (O-15), and the O-10 settings order; drafts and allowed claims are ready in `docs/reports/2026-12-04-remaining-work-review.md`      | -                                                                                                                                                            |
| T-86 | re-run the docs baseline after 2026-12-09, writing it only if unchanged | blocked | lead  | `docs/.baseline.json`              | calendar: on or after 2026-12-09, dry run first; a new finding is fixed, never absorbed                                                                                                   | -                                                                                                                                                            |
| T-96 | delegated-arm rerun at the shipped 60-step child budget                 | pending | lead  | `.dsh/bench/**`, `docs/reports/**` | owner approval (after T-97), then a refrozen 12-run B1/B2 extension with `childMaxSteps: 60` and a raised run-token ceiling; pass@1 per cell, caps, child artifacts; no pooling with T-92 | blocked: needs the owner's yes for another ≈6M parent tokens (T-92 shows the 30-step child cap, not delegation quality, produced the delegated-arm failures) |

| T-97 | raise the child/run token ceiling and retest forced delegation before any further benchmark spend | pending | lead | `packages/core/src/session/budget.ts`, `E:\dsh-plugins\dsh-smolagents\**`, `C:\Users\AhmadMhmoud\.dsh\profiles\web\**` | owner's yes for the package ceiling change and one GUI restart; then one forced-delegation run must finish without `limitTotalTokens` before T-96 is refrozen | `docs/reports/2026-12-10-package-three-arm-comparison.md` §F2 — package runs first edit at ~0.2–0.68M processed and need 3.08M to finish Task A; 1M binding |
| T-98 | make a failed delegated run report its tokens, steps and wall, so parent+child totals are measurable | pending | lead | `E:\dsh-plugins\dsh-smolagents\**`, `.dsh\prodbench/**` | no owner gate; start before T-97 because every later number depends on it — sum step usage, cache = total − input − output, wall around `child.run`, artifacts on failure, schema unchanged | `docs/reports/2026-12-10-package-three-arm-comparison.md` §F7 — header zeroed on the capped child again 2026-12-10 |
| T-99 | route ordinary `subagent` delegation through the smolagents provider in the Smolagents preset and prove it in the GUI | pending | lead | `E:\dsh-plugins\dsh-smolagents\**`, `C:\Users\AhmadMhmoud\.dsh\profiles\web\**` | blocked_by T-97, T-98, T-101; then recursion guard, bundle reinstall, one restart, and the council's Step Zero run (one forced delegation) | `docs/reports/2026-12-09-subagent-routing-council.md` |
| T-100 | rule whether Agent Teams teammates can run on the package | blocked | lead | `docs/reports/**` | owner's confirmation of the council ruling: not through the SubagentProvider seam (teammates are continuable; the continuation manager owns their turns); revisit only with a resumable package session + team-runtime integration | `docs/reports/2026-12-09-subagent-routing-council.md` (F9) |
| T-101 | cut the package action-format tax and plumb the model options the bridge drops | pending | lead | `packages/models/**`, `packages/smolagents-ts/**`, `E:\dsh-plugins\dsh-smolagents\**` | owner's read of `docs/reports/2026-12-10-package-three-arm-comparison.md`; format probe rerun at n≥6 before any source change; normalise native tool-call markup (or a `ToolCallingAgent` child mode), forward `reasoningEffort`/provider options, honest capabilities; gates T-99's Step Zero | - |

<!-- rotate:end -->

## Blocked

T-88 (the DSH Step Zero spike) closed on 2026-12-05 with `docs/reports/2026-12-05-dsh-step-zero.md`; T-89 is in progress (bundle v1, live preset, real-task defect fixed; a restart and the owner run remain) and T-90 is gated on it (decision 0048, plan `docs/plans/2026-12-05-dsh-smolagents-integration-plan.md`). T-87 stays pending and supplies the benchmark's two package tasks. T-85 and T-86 still wait: T-85 on the owner (accounts and a fresh posting yes) and T-86 on the calendar (2026-12-09). T-84 closed on 2026-12-04: nine of the competitor's eighteen counted examples are recreated and green offline, the other nine are listed with their gaps, and the verdict is in `docs/reports/2026-12-04-example-parity.md`. T-83 closed on 2026-12-04: decisions 0044-0047 record the executable owner round and hand O-15 and the baseline to T-85/T-86. T-70 closed on 2026-12-04: the key was supplied and the live path passed five checks after a chunked-output defect was fixed. T-82 closed the 2026-12-04 review: the final commit is green in CI and the record is written. T-78 closed on 2026-12-04: 0.2.0 is published from a green release sha with its tags and GitHub release. T-14 was pu…
(see `docs/10-runbooks/publish-0.1.0.md`) and rotated to the archive on 2026-12-04. The owner
settled T-24, T-52 and T-54 on 2026-11-13; T-52, T-77, T-54 and T-24 closed the same day.
T-16, T-18 and T-28 left the live table on 2026-10-25 when their decisions were
recorded; T-74, T-75 and T-76 (the `0039` plugin contract) closed on 2026-11-13; T-49, T-50, T-51, T-39 and T-48 are done, so the pre-release sequence is complete. A blocked row
stays in the live table above; only `done` rows rotate to
`docs/tasks/archive-2026.md`.
