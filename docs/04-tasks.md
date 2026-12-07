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

| id   | title                                                                                          | status      | owner | scope                                                                                                               | gate                                                                                                                                                                                                                                                                                                                                                      | evidence                                                                                                                                                                                                                                                                   |
| ---- | ---------------------------------------------------------------------------------------------- | ----------- | ----- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T-92 | rerun T-90 with a cap sized from observed need and child usage surfaced                        | pending     | Lead  | `.dsh/bench/**`, `docs/reports/**`                                                                                  | Refrozen pre-registration before the first run: parent cap >= 2,000,000 tokens (or per-step), child token usage read from smolagents run artifacts; keep the same 18-run matrix                                                                                                                                                                           | —                                                                                                                                                                                                                                                                          |
| T-93 | make `smolagents_run` adopted outside the preset: host-plane mount + calibrated routing prompt | in_progress | Lead  | restart, then a neutral live GUI task must call smolagents_run unprompted; decide structural routing if it does not | four headless tests with tool host-mounted: explicit call succeeded (11 steps, 8 calls, 10,042/4,197 tok); soft persona delegated 0 (18 pwsh); strict blanket persona delegated but child errored at 31 steps (budget); deployed calibrated persona delegated 0 (14 pwsh) — prompt wording is fragile, availability is fixed. Live GUI test needs restart | three headless tests: explicit call success (11 steps), soft persona 0 use/18 pwsh, strict blanket 0 call (deliberation under boot-set rules); tool now host-mounted and preset persona/tool description rewritten; profile copies refreshed; live test blocked on restart |
| T-85 | publish the announcement and apply the repo settings the owner owes                            | blocked     | owner | `docs/reports/**`                                                                                                   | owner accounts plus a fresh yes for the post and blog (O-15), and the O-10 settings order; drafts and allowed claims are ready in `docs/reports/2026-12-04-remaining-work-review.md`                                                                                                                                                                      | -                                                                                                                                                                                                                                                                          |
| T-86 | re-run the docs baseline after 2026-12-09, writing it only if unchanged                        | blocked     | lead  | `docs/.baseline.json`                                                                                               | calendar: on or after 2026-12-09, dry run first; a new finding is fixed, never absorbed                                                                                                                                                                                                                                                                   | -                                                                                                                                                                                                                                                                          |

<!-- rotate:end -->

## Blocked

T-88 (the DSH Step Zero spike) closed on 2026-12-05 with `docs/reports/2026-12-05-dsh-step-zero.md`; T-89 is in progress (bundle v1, live preset, real-task defect fixed; a restart and the owner run remain) and T-90 is gated on it (decision 0048, plan `docs/plans/2026-12-05-dsh-smolagents-integration-plan.md`). T-87 stays pending and supplies the benchmark's two package tasks. T-85 and T-86 still wait: T-85 on the owner (accounts and a fresh posting yes) and T-86 on the calendar (2026-12-09). T-84 closed on 2026-12-04: nine of the competitor's eighteen counted examples are recreated and green offline, the other nine are listed with their gaps, and the verdict is in `docs/reports/2026-12-04-example-parity.md`. T-83 closed on 2026-12-04: decisions 0044-0047 record the executable owner round and hand O-15 and the baseline to T-85/T-86. T-70 closed on 2026-12-04: the key was supplied and the live path passed five checks after a chunked-output defect was fixed. T-82 closed the 2026-12-04 review: the final commit is green in CI and the record is written. T-78 closed on 2026-12-04: 0.2.0 is published from a green release sha with its tags and GitHub release. T-14 was pu…
(see `docs/10-runbooks/publish-0.1.0.md`) and rotated to the archive on 2026-12-04. The owner
settled T-24, T-52 and T-54 on 2026-11-13; T-52, T-77, T-54 and T-24 closed the same day.
T-16, T-18 and T-28 left the live table on 2026-10-25 when their decisions were
recorded; T-74, T-75 and T-76 (the `0039` plugin contract) closed on 2026-11-13; T-49, T-50, T-51, T-39 and T-48 are done, so the pre-release sequence is complete. A blocked row
stays in the live table above; only `done` rows rotate to
`docs/tasks/archive-2026.md`.
