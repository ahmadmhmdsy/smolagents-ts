# 0042 — a plan with no Status line is a pinned record, not live status

**Contract**

- **Role:** the record that settles how the plan tree distinguishes live work from a record written before the Status convention.
- **Mutability:** frozen once accepted; a reversal is written as a new record and this one is left standing.
- **Read when:** asking whether a file under `docs/plans/` still describes live work, or before editing a plan's Status line.
- **Update when:** never. A reversal is a new record.

- **Status:** accepted
- **Date:** 2026-12-04T17:00:00+03:00
- **Decided by:** lead, executing review item D-05 under the owner's 2026-12-04 authorization of the finish plan's Track B
- **Supersedes:** none.

## Context

`docs/00-schema.md` gives a plan one of five status values, and the 2026-12-04 review found the tree disagreeing with its own form: six plans used `active` or `complete`, four plans that were finished still read `in_progress`, and fifteen of thirty plans carried no Status line at all. The status-less fifteen are the S0–S6 execution plans and the T-13 module plans written between 2026-10-12 and 2026-10-14, before Status became part of the plan form. Their work is what 0.1.0 published; their completion is recorded in `docs/reports/` and `docs/tasks/archive-2026.md`, not in a Status line.

The review read the absence as staleness and offered two answers: add a status to every plan, or declare the subplans historical. `AGENTS.md` already says a record under `docs/plans/` is history pinned to the revision it was written at, so the second answer is the one consistent with the pack. Adding `Status: done` to fifteen executed plans would carry a 2026-12-04 verification timestamp for work nobody re-verified that day, which is the same class of false claim this review exists to remove.

## Decision

1. A plan that carries a Status line is live metadata. Its value is one of `draft`, `approved`, `in_progress`, `done` or `abandoned`, and it is updated in place when the plan closes.
2. A plan that carries no Status line is a pinned record. It is read as the plan that was executed, with the completion report and the handoff as its outcome; no retrospective Status line is added to it. Its date and its content pin it.
3. Closing a live plan writes the date and the evidence artifact into the Status line (for example `done — T-58 to T-66 landed at 18d9c03`) and leaves the plan body as written. A task table inside a plan is the plan's creation state; the live task board and the archive are the current status.
4. A plan written after this record starts with a Status line in the schema vocabulary.
5. The four plans closed under review item D-05 are `2026-10-16-release-0.1.0-readiness-plan.md`, `2026-10-24-phase-1-execution-plan.md`, `2026-10-25-open-decisions-plan.md` and `2026-10-31-review-fixes-plan.md`. The five phase plans that used `complete` were normalized to `done`; their content did not change.

## Alternatives considered

| Alternative                                                 | Why it was not chosen                                                                                                |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Add `Status: done` to all fifteen status-less plans         | It invents a verification date and turns a settled record into a status surface that drifts again                    |
| Leave the absence unexplained                               | The review's finding returns every time a reader asks whether the plan is still live                                 |
| Move the executed plans into `docs/handoff/archive-2026.md` | Plans are the plan record and the handoff is narrative; moving them would break the links the completion reports use |
| Add a validator check that every plan has a Status line     | It would fail fifteen legitimate records, or force the retrospective statuses rejected above                         |

## Consequences

**Positive**

- A Status line means what it says wherever it appears; readers stop treating an old plan as current work.
- The executed-plan records stay untouched, and the completion reports keep their role as the close evidence.

**Negative / accepted costs**

- A reader must notice whether a plan has a Status line, or read its date, to tell a record from live work. The convention is carried by this record and by `docs/00-schema.md`, not enforced by the validator.
- `docs/00-schema.md` still tolerates a plan form without a Status field; tightening the form to require one is left to a future record.

## Reversibility

Easy. Reversing means adding retrospective statuses, which this record already prices as a false claim; a future record can decide differently.

## Follow-up

- [ ] `docs/00-schema.md`'s plan form should require a Status line for new plans. Owner: lead, in the pack-schema pass.
