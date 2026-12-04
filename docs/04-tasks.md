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
| T-78 | cut and publish 0.2.0 from a green release sha, then record it | in_progress | lead | `.changeset/**`, `package.json`, `packages/**`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.gitignore`, `scripts/check-ci.mjs`, `docs/10-runbooks/**`, `docs/reports/**` | the P0 blockers in `docs/reports/2026-12-04-remaining-work-review.md` are cleared, the local gate is green, CI is green on the release sha, and the npm token is present | `docs/plans/2026-12-04-finish-0.2.0-plan.md` |
| T-79 | make the context pack true after 0.2.0 | pending | lead | `docs/**`, `AGENTS.md`, `context-pack.json`, `scripts/validate_context.py`, `packages/**/README.md` | T-78 done; one writer per file | `docs/reports/2026-12-04-remaining-work-review.md` items D-01 to D-14 |
| T-80 | close the P2 security and gate residuals | pending | lead | `.github/workflows/ci.yml`, `.prettierrc`, `.prettierignore`, `packages/{tools,core,exec-pyodide}/**`, `scripts/**`, `docs/02-environment.md` | T-78 done; disjoint from T-79's doc files | review items Q-01 to Q-13 |
| T-81 | build the adoption surface | pending | lead | `README.md`, `packages/*/README.md`, `docs/guides/**`, `.github/**`, `apps/docs-site/**`, `examples/**`, `typedoc.json` | T-78 done; the API reference needs the published types | review items A-01 to A-10 |
| T-82 | close the record and validate the whole effort | pending | lead | `docs/03-handoff.md`, `docs/04-tasks.md`, `docs/tasks/**`, `docs/05-memory.md`, `docs/memory/**`, `docs/09-decisions/**`, `docs/reports/**` | T-78 to T-81 done | validator, selftest and rotate clean; CI green on the final sha |
| T-70 | run the E2B path live | blocked | owner | `docs/10-runbooks/exec-remote-live-backends.md` | an `E2B_API_KEY` on this host | - |
<!-- rotate:end -->

## Blocked

One row waits on the owner: T-70 (E2B key). T-14 was published on 2026-11-13
(see `docs/10-runbooks/publish-0.1.0.md`) and rotated to the archive on 2026-12-04. The owner
settled T-24, T-52 and T-54 on 2026-11-13; T-52, T-77, T-54 and T-24 closed the same day.
T-16, T-18 and T-28 left the live table on 2026-10-25 when their decisions were
recorded; T-74, T-75 and T-76 (the `0039` plugin contract) closed on 2026-11-13; T-49, T-50, T-51, T-39 and T-48 are done, so the pre-release sequence is complete. A blocked row
stays in the live table above; only `done` rows rotate to
`docs/tasks/archive-2026.md`.
