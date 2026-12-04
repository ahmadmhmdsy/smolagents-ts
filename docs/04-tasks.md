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

| Column | Meaning |
|---|---|
| id | stable identifier; never reused |
| title | what it delivers, in one line |
| status | the task's workflow state — `docs/00-schema.md` owns the values |
| owner | who is accountable right now |
| scope | the paths this task may modify — required when more than one writer is active |
| gate | what unblocks it, or the immediate next step |
| evidence | the artifact that proves the status — required for done |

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
| id | title | status | owner | scope | gate | evidence |
|---|---|---|---|---|---|---|
| T-70 | run the E2B path live | blocked | owner | `docs/10-runbooks/exec-remote-live-backends.md` | an `E2B_API_KEY` on this host | - |
| T-83 | settle the owner round: O-14, O-08, O-16 and the O-15 announcement | pending | owner | `docs/09-decisions/**`, `docs/reports/2026-12-04-close-out-addendum.md` | the owner has answered O-14, O-08 and O-16 and given or withheld a fresh yes for O-15 | - |
<!-- rotate:end -->

## Blocked

Two rows wait on the owner: T-70 (E2B key) and T-83 (the decision round recorded in `docs/reports/2026-12-04-close-out-addendum.md`). T-82 closed the 2026-12-04 review: the final commit is green in CI and the record is written. T-78 closed on 2026-12-04: 0.2.0 is published from a green release sha with its tags and GitHub release. T-14 was published on 2026-11-13
(see `docs/10-runbooks/publish-0.1.0.md`) and rotated to the archive on 2026-12-04. The owner
settled T-24, T-52 and T-54 on 2026-11-13; T-52, T-77, T-54 and T-24 closed the same day.
T-16, T-18 and T-28 left the live table on 2026-10-25 when their decisions were
recorded; T-74, T-75 and T-76 (the `0039` plugin contract) closed on 2026-11-13; T-49, T-50, T-51, T-39 and T-48 are done, so the pre-release sequence is complete. A blocked row
stays in the live table above; only `done` rows rotate to
`docs/tasks/archive-2026.md`.
