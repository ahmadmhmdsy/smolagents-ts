# 0046 — the React layer is on the core's version line, and react-ui keeps its own

**Contract**

- **Role:** the record that answers 0005's open question about which version line the React layer ships on, without rewriting the frozen record that asked it.
- **Mutability:** frozen once accepted; moving a published package between version lines is a new record.
- **Read when:** editing the changeset `fixed` group, or deciding which line a React package ships on.
- **Update when:** never. A reversal is a new record.

- **Status:** accepted
- **Date:** 2026-12-04T22:30:00+03:00
- **Decided by:** lead, executing review item O-14(b) under the owner's 2026-12-04 delegation to proceed with the recommended owner round
- **Supersedes:** none (it answers the follow-up at 0005:68; 0005 itself is frozen and stays as written)

## Context

0005 accepted the React layer's public surface and left one follow-up: "Decide in S6 whether the React layer ships on the same version line as the core." React joined the changeset `fixed` group at commit `a27bee1` (2026-10-14 02:33), twenty-seven minutes after 0005 was written (02:06), and it has shipped in-group ever since — the 0.2.0 release note records `@smolagents-ts/react` moving in the same cut as core.

`@smolagents-ts/react-ui` was never a member of the group. 0035 refused adding the five packages outside it, and react-ui's 0.2.0 came from its own changeset: the two packages share a number by arithmetic, not by a shared line. Writing the decision as an amendment inside 0005 was tried and failed — the record is frozen, and its Contract says a reversal is a new record.

## Decision

1. `@smolagents-ts/react` is a member of the changeset `fixed` group and ships on the core's version line. Its version moves whenever the highest bump in the group moves, and its dependency ranges are published against the matching core version.
2. `@smolagents-ts/react-ui` stays outside the group on its own version line. A matching number between the two is arithmetic, not co-versioning; the packages are separate opt-in installs.
3. The question at 0005:68 is answered by this record. 0005 is not edited and is not superseded: its surface decision stands, and only its open follow-up is closed here.

## Alternatives considered

| Alternative                                                             | Why it was not chosen                                                                                                                                             |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Write the answer as an amendment inside 0005                            | 0005 is frozen ("never rewritten"); the note-inside-another-document route had already failed once                                                                |
| Move `react-ui` into the fixed group so all React packages share a line | 0035 refused adding the five outside the group, and a fixed group applies its highest bump to every member; separate opt-in installs keep separate lines          |
| Remove `react` from the group and give it its own line                  | It would invert a shipped arrangement for a library whose hooks are typed against core's public API, and it would spend a version move to do it                   |
| Leave the follow-up open                                                | The review found it still open after both packages shipped in-group; an open question beside a settled practice is the ambiguity decision records exist to remove |

## Consequences

**Positive**

- A caller can rely on one version number for core and React together.
- The two React packages' lines are named, so a shared number is not mistaken for a shared release train.

**Negative / accepted costs**

- The React package cannot release a fix without the group's version move; that is the cost 0035 already accepted for its members.
- If `react-ui` ever joins the group, 0035 is the record that gets superseded, not this one.

## Reversibility

Moderate. Moving a published package between lines changes its dependency ranges and needs a new record consulted against 0035; changing the policy before another publish is a config edit plus this record's replacement.

## Follow-up

- [x] The decisions index gains this row in the same commit. Owner: lead.
- [ ] If a future release puts `react-ui` into the group, write a record superseding 0035 and citing this one. Owner: whoever edits `.changeset/config.json`.
