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

| id    | title                                                                                        | status      | owner | scope                                | gate                                                                                                                              | evidence                         |
| ----- | -------------------------------------------------------------------------------------------- | ----------- | ----- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| T-85  | publish the announcement and apply the repo settings the owner owes                          | blocked     | owner | `docs/reports/**`                    | owner accounts and a fresh yes (O-15), plus the O-10 settings order; drafts in `docs/reports/2026-12-04-remaining-work-review.md` | -                                |
| T-86  | re-run the docs baseline after 2026-12-09, writing it only if unchanged                      | blocked     | lead  | `docs/.baseline.json`                | on or after 2026-12-09, dry run first; a new finding is fixed, never absorbed                                                     | -                                |
| T-96  | delegated-arm rerun at the shipped 60-step child budget                                      | pending     | lead  | `.dsh/bench/**`                      | owner yes after T-97 and G2; refrozen 12-run B1/B2; pass@1, caps, artifacts; no pooling                                           | blocked: ≈6M token yes; G2 first |
| T-97  | raise the child token ceiling through a deployment seam                                      | pending     | lead  | budget.ts, agent/**, plugin, profile | owner yes: decision record, published minor, 3M row, dep bump, restart; no `limitTotalTokens` stop at the row ceiling             | council M4; plan Phase 2         |
| T-98  | failed child run reports tokens, steps, wall and replies in the tool result                  | in_progress | lead  | plugin, `.dsh/prodbench/**`          | Phase 0 code done; owner restarts the GUI and runs one smoke; see `docs/reports/2026-12-10-phase0-bridge-implementation.md`       | 19 offline tests green (A1-A11)  |
| T-99  | rule whether ordinary `subagent` delegation routes through the smolagents provider           | blocked     | lead  | plugin, profile                      | SUSPENDED: child-attributed G2, provider usage (DSH), depth bound, native `subagent` arm, deliberate delegate re-add              | council M6; plan Phase 3         |
| T-100 | rule whether Agent Teams teammates can run on the package                                    | blocked     | lead  | `docs/reports/**`                    | owner confirmation: not through the SubagentProvider seam; revisit with a resumable package session + team runtime                | 2026-12-09 routing council (F9)  |
| T-101 | cut the format tax and forward the model options the bridge drops                            | pending     | lead  | models/**, smolagents-ts/**, plugin  | Phase 0 forwards `reasoningEffort`, records replies; Phase 1 pre-registers the session probe; converter needs a 13+6 corpus       | council M5; plan Phases 0/1/4    |
| T-102 | bridge truth and safety: failure ledger, recursion bounds, pack, limits echo, six-tool plane | in_progress | lead  | plugin, profile                      | plugin 1.0.1 built and reinstalled; owner restart + smoke; report `docs/reports/2026-12-10-phase0-bridge-implementation.md`       | 19 offline tests green (A1-A11)  |
| T-103 | cheap delegated-child evidence: probe + wiring smoke before package change                   | pending     | lead  | `.dsh/prodbench/**`, plugin tests    | owner yes ~30 requests + ≤4 runs after G0; pre-registered table; no rate claim                                                    | council P4; plan Phase 1         |

<!-- rotate:end -->

## Blocked

T-88 (the DSH Step Zero spike) closed on 2026-12-05 with `docs/reports/2026-12-05-dsh-step-zero.md`; T-89 is in progress (bundle v1, live preset, real-task defect fixed; a restart and the owner run remain) and T-90 is gated on it (decision 0048, plan `docs/plans/2026-12-05-dsh-smolagents-integration-plan.md`). T-87 stays pending and supplies the benchmark's two package tasks. T-85 and T-86 still wait: T-85 on the owner (accounts and a fresh posting yes) and T-86 on the calendar (2026-12-09). T-84 closed on 2026-12-04: nine of the competitor's eighteen counted examples are recreated and green offline, the other nine are listed with their gaps, and the verdict is in `docs/reports/2026-12-04-example-parity.md`. T-83 closed on 2026-12-04: decisions 0044-0047 record the executable owner round and hand O-15 and the baseline to T-85/T-86. T-70 closed on 2026-12-04: the key was supplied and the live path passed five checks after a chunked-output defect was fixed. T-82 closed the 2026-12-04 review: the final commit is green in CI and the record is written. T-78 closed on 2026-12-04: 0.2.0 is published from a green release sha with its tags and GitHub release. T-14 was pu…
(see `docs/10-runbooks/publish-0.1.0.md`) and rotated to the archive on 2026-12-04. The owner
settled T-24, T-52 and T-54 on 2026-11-13; T-52, T-77, T-54 and T-24 closed the same day.
T-16, T-18 and T-28 left the live table on 2026-10-25 when their decisions were
recorded; T-74, T-75 and T-76 (the `0039` plugin contract) closed on 2026-11-13; T-49, T-50, T-51, T-39 and T-48 are done, so the pre-release sequence is complete. A blocked row
stays in the live table above; only `done` rows rotate to
`docs/tasks/archive-2026.md`.
