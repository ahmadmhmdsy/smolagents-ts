# 0043 — the adapter contract version carries a deprecation window

**Contract**

- **Role:** the one-page compatibility promise behind `MODEL_ADAPTER_VERSION`, so an adapter author can tell whether and when their contract version stops working.
- **Mutability:** frozen once accepted; a wider or narrower window is a new record, not an edit here.
- **Read when:** writing or upgrading a model adapter, bumping `MODEL_ADAPTER_VERSION`, or deciding whether a seam change needs an adapter version.
- **Update when:** never. A reversal is a new record.

- **Status:** accepted
- **Date:** 2026-12-04T17:00:00+03:00
- **Decided by:** lead, executing review item D-14 under the owner's 2026-12-04 authorization of the finish plan's Track B; decision 0034's reversibility clause is the premise
- **Supersedes:** none.

## Context

0.1.0 shipped `MODEL_ADAPTER_VERSION = 1`: every message's content was a string. 0.2.0 makes version 2 public: `ChatMessage.content` may be a string or a parts array, and an adapter maps parts to its wire (decision 0034). Version 1 adapters keep working through `upgradeModelAdapter`, which flattens text parts to the string that contract expects, refuses media with `UnsupportedContentError` before the adapter is called, reports `images` and `audio` as false, and wraps every model that does not declare version 2, including one that declares nothing (decision 0036).

The 2026-12-04 review found the promise missing. The open-decisions plan and the T-56 row said the deprecation policy was owed, no policy file existed, and the multimodal plan never carried it. A public version constant with no window leaves an adapter author unable to tell whether version 1 stops working in 0.2.1, 0.3.0 or 1.0.0.

## Decision

1. `MODEL_ADAPTER_VERSION` is the version of the adapter contract the loop speaks. An adapter declares the version it was written against; the loop calls `upgradeModelAdapter` for anything that does not declare the current one.
2. A bump is breaking only when it removes or renames a contract member, narrows the input or output an adapter must accept, or changes what a capability flag means. An additive optional member, or a new capability flag whose false value is honest, does not bump the number.
3. Version 1 to version 2 window. Version 2 is current from 0.2.0 (2026-12-04). Version 1 adapters are supported in every 0.2.x release, with exactly the 0036 limits above. Version 1 support is removed no earlier than the first 0.3.x release, and only in a release whose note names the removal.
4. Version 2 to version 3 promise. A future version 3 exists only because of a breaking change under item 2. When it ships, version 2 adapters keep working for the whole minor release that introduces version 3 and are removed no earlier than the following minor, through a shim that refuses what version 2 cannot express instead of degrading silently. The release note that introduces version 3 names both the window and the refusal.
5. A patch release never removes an adapter contract version. While the package line is pre-1.0, an adapter-contract bump rides a minor release (0.x.0); a patch may fix adapter behaviour but may not change the contract.
6. The promise is kept in code and proven by test: `packages/core/src/model.ts` holds the constant, `ModelAdapterV1`/`ModelAdapterV2` and `upgradeModelAdapter`; `packages/core/test/model-adapter.test.ts` covers the shim and the media refusal; `packages/models/test/adapter-conformance.test.ts` runs the current contract over every shipped adapter.

## Alternatives considered

| Alternative                                             | Why it was not chosen                                                                                                     |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Leave the window unwritten                              | The status quo the review rejected: a public constant with no promise is a trap for adapter authors                       |
| Remove version 1 at 0.2.0                               | It breaks every adapter written against 0.1.0 at the first minor, including the four shipped adapters' external copies    |
| Support every old contract version forever              | It freezes the seam: a future breaking change would carry an ever-growing shim for contracts nobody can name a caller for |
| Promising "the previous version" with no release window | "Previous" does not say when removal happens; the author still cannot plan                                                |
| Bumping the version for additive changes                | It would churn every adapter for changes that do not break any of them                                                    |

## Consequences

**Positive**

- An adapter author can plan: version 1 is safe through 0.2.x, and version 2 is safe through the minor after version 3 ships.
- The shipped adapters and the shim already satisfy the promise, so this record states behaviour rather than scheduling work.

**Negative / accepted costs**

- The promise constrains the next breaking seam change: it must carry a shim and a window, which is work a fast break would skip.
- A version-1 adapter still cannot take media; that is the 0036 limit, not a defect of this window.

## Reversibility

Moderate. Widening a window is cheap. Narrowing a published window is itself a breaking promise change and needs its own record that supersedes this one.

## Follow-up

- [ ] `packages/models/README.md` links this record from its compatibility section. Owner: adoption (T-81).
- [ ] The 0.2.0 release note gains a dated post-release addendum naming this record. Owner: truth (T-79).
