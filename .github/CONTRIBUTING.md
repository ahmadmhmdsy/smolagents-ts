# Contributing to smolagents-ts

Thanks for helping. This is an unofficial TypeScript port of Hugging Face's
`smolagents`, so the first thing to know is that the repository is a context
pack as much as a codebase: identity, rules, design record and plans live in
files that say which one is the owner of each truth.

## Read first

1. `AGENTS.md` — the router. It names the boot set and every home. It also lists
   the frozen surfaces: `SOUL.md`, the rule modules under `rules/`, the
   `_templates/` forms, the licence files and the first line of `README.md`.
2. `SOUL.md` — what this project is, the same in every session.
3. The scoped `AGENTS.md` for the package you are touching, for example
   `packages/core/AGENTS.md`. It names that component's entry points, its
   smallest validation command and its hazards.
4. `docs/03-handoff.md` and `docs/04-tasks.md` for where the work stands now.

## Set up

Node `>=22.12` and pnpm `12.3.4`, which is the `packageManager` field; Corepack
picks it up. From the repository root:

```bash
corepack enable
pnpm install
```

The gate needs no key and no network beyond the install: every model test drives
an injected `fetch` against a recorded fixture, and the CLI test runs a code
agent on the core's `MockModel`.

## Prove your change

One command proves the whole repository:

```bash
pnpm gate
```

It runs, in order, typecheck, the version sync check, formatting, lint,
dependency-cruiser, the full test suite, the build, publint, attw, the CI check,
the pack smoke and the docs-site build. It is slow; during work, run the parts
you touched:

```bash
pnpm typecheck
pnpm vitest run --project core        # one vitest project
pnpm lint
pnpm format:check
```

A change to published behaviour needs a test that fails before it and passes
after. A change to a guide also needs the test that runs its example blocks:
`docs/guides/README.md` states the convention — every code block is copied
from a gate test, and the guide names that test.

## Pull requests

- **One concern per pull request.** A fix, its test, its changeset and its doc
  update belong together; two unrelated fixes do not.
- **Open an issue first** for anything larger than a typo or a broken link, so
  the approach is agreed before the patch. Say what you already tried.
- **Stand behind the diff.** Using an AI assistant is welcome; a person must
  have read the change, run the checks and be able to explain it. Generated
  patches that nobody can answer questions about are closed.
- **Say if the change derives from upstream.** The port records its derivation
  in `docs/attribution.md`; a behaviour taken from upstream `smolagents` names
  the module and the upstream file there, and keeps the Apache-2.0 terms.
- **Do not add an integration to the core.** Built-in tools, provider adapters
  and per-site scrapers do not go into the runtime without a recorded decision;
  publish the integration beside the library or open a decision first.
- **Never commit a key, a token or a captured private response.** Tests use
  hand-shaped fixtures; a live capture is not a fixture this repository keeps.

## Changesets

A change that a consumer can observe in a published package needs a changeset:

```bash
pnpm changeset
```

Choose the packages and the bump. `smolagents-ts`, `@smolagents-ts/core`,
`@smolagents-ts/models`, `@smolagents-ts/tools`, `@smolagents-ts/exec-quickjs`
and `@smolagents-ts/react` are one fixed group and are always versioned
together; the other packages follow the group. Then run `pnpm version:check`
and commit the changeset with the change.

## Documentation

- The user guides live in `docs/guides/`; the form is `_template.md` and the
  index is `README.md` beside it.
- The mechanism lives in the numbered documents `docs/00` to `docs/10`; a
  record (design, plan, report, research) is history pinned to the revision it
  was written at, not the live answer.
- The package READMEs are published to npm. A relative Markdown link does not
  survive npm's renderer, so a package README links to the repository by
  absolute `https://github.com/ahmadmhmdsy/smolagents-ts/...` URL.

## Reporting a security issue

Do not open a public issue for a vulnerability. Use the repository's Security
tab and its private reporting flow, or contact the maintainer directly; a report
that includes a reproduction, the affected version and the impact is the
fastest path to a fix. That contact path is a placeholder until the repository
owner publishes a security policy: no address is claimed here on the owner's
behalf.

## Code of conduct

Participation is covered by [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md), which is
the Contributor Covenant 2.1 adapted for this project. That file owns how a
report is made and what happens after it.

## Licence

Contributions are accepted under Apache-2.0, the licence in `LICENSE`. By
opening a pull request you confirm you have the right to submit the change under
those terms.
