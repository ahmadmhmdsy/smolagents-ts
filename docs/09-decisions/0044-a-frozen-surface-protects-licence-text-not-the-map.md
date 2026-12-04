# 0044 — a frozen surface protects licence text, not the map

**Contract**

- **Role:** the rule that separates byte-frozen project surfaces from surfaces that are protected differently, and that keeps the router from restating a rule another file owns.
- **Mutability:** frozen once accepted; a wider freeze is a new record, not an edit here.
- **Read when:** changing the router's "Project surfaces with their own protection" section, or deciding whether a protected record or map may be edited.
- **Update when:** never. A reversal is a new record.

- **Status:** accepted
- **Date:** 2026-12-04T22:30:00+03:00
- **Decided by:** lead, executing review item O-08 under the owner's 2026-12-04 delegation to proceed with the recommended owner round
- **Supersedes:** none

## Context

The router said three files were one class: "`LICENSE`, `NOTICE` and `docs/attribution.md` — the licence text, the derivation notice and the upstream map, kept verbatim and never regenerated." The map's own **Contract** says the opposite: **Mutability: live** — a row is updated in place when a module is translated, adapted or dropped, and the pinned upstream commit changes only with a recorded re-pin.

Both statements cannot be true, and one file is more useful alive. The licence text and the derivation notice are promises a legal reader acts on; freezing them costs nothing because they change only through a recorded legal decision. The upstream map is operational: every ported module updates a row, and freezing it would freeze the project's maintenance record. The router is where a reader learns what is protected, so a wrong entry there is not a harmless duplication — it is the only sentence most readers will see.

The 2026-12-04 review recorded the contradiction as O-08: "AGENTS and the file disagree; one must change." Four routes were live: freeze the map, keep both statements, flip the file's Contract, or correct the router silently.

## Decision

1. Among the project surfaces listed in the router, only `LICENSE` and `NOTICE` are byte-frozen: kept verbatim, never regenerated, changed only by a recorded legal decision.
2. `docs/attribution.md` is a live operational map. Its own `## Contract` is the only statement of what may change in it, and an ordinary port updates a row in place. The pinned upstream commit moves only with a recorded re-pin.
3. The router names each protected project surface with its role and the file that owns its rule; it restates no mutation rule of its own. The router's section heading changes from "with the same protection" to "with their own protection".
4. `.prettierignore` may exempt a protected surface from formatting. An exemption means "Prettier never touches it", not "it is frozen"; the gate runbook says so in those words.

## Alternatives considered

| Alternative                                     | Why it was not chosen                                                                                                                         |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Freeze the attribution map verbatim             | It would freeze the maintenance record the project updates on every port, and the next port would either violate the router or stop recording |
| Keep both statements                            | The state the review rejected: the router and the file disagree, and a reader has no way to know which is current                             |
| Flip `docs/attribution.md`'s Contract to frozen | It sacrifices the map's usefulness to preserve a sentence in the router that should not have carried a rule                                   |
| Correct the router silently, with no record     | This was contested, constrains future edits, and a reasonable future agent would ask why the map is exempt — the three tests for a record     |

## Consequences

**Positive**

- The router and the map agree, and the rule has one home.
- The map stays maintainable: ordinary ports remain ordinary edits.
- The gate can still exempt protected prose from formatting without implying immutability.

**Negative / accepted costs**

- Two classes of protection now exist, and a reader must follow one pointer to learn the map's rule.
- The router is a frozen surface, so this correction is itself recorded here and in the index; the router text is edited once, under this record.

## Reversibility

Easy. Widening the freeze is a new record plus a router edit; narrowing it is this record's rule applied more narrowly. Neither changes a published artifact.

## Follow-up

- [x] `AGENTS.md` gains the two-bullet wording in the same commit; `docs/10-runbooks/gate.md` retitles the list to "surfaces Prettier never touches". Owner: lead.
- [x] The decisions index gains this row in the same commit. Owner: lead.
