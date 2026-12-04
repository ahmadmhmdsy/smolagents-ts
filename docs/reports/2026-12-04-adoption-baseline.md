# Adoption baseline — measured 2026-12-04

**Contract**
- **Role:** the Step Zero adoption reading the 2026-12-04 review asked for (A-09), measured after the 0.2.0 publish.
- **Mutability:** frozen once recorded; a later reading is a new file.
- **Read when:** judging whether the 0.2.0 release and the adoption surface moved anything.
- **Update when:** the next reading is taken.

Source: `https://api.github.com/repos/ahmadmhmdsy/smolagents-ts` and
`https://api.npmjs.org/downloads/point/last-week/<name>`, read 2026-12-04. The npm
window is 2026-11-27 to 2026-12-03 (last complete week before the publish); the
GitHub reading is after the publish.

## GitHub

| metric | value |
|---|---|
| stars | 0 |
| forks | 0 |
| open issues | 0 |
| watchers | 0 |
| default branch | `main` |
| pushed_at | 2026-12-04T13:26:36Z |

## npm downloads, last week

| package | downloads |
|---|---|
| `smolagents-ts` | 25 |
| `@smolagents-ts/core` | 20 |
| `@smolagents-ts/models` | 47 |
| `@smolagents-ts/tools` | 21 |
| `@smolagents-ts/exec-quickjs` | 39 |
| `@smolagents-ts/exec-pyodide` | 19 |
| `@smolagents-ts/exec-remote` | 18 |
| `@smolagents-ts/mcp` | 26 |
| `@smolagents-ts/react` | 21 |
| `@smolagents-ts/react-ui` | 18 |
| `@smolagents-ts/cli` | 28 |
| `@smolagents-ts/retrieval` | not found (new package, below the reporting floor) |
| `@smolagents-ts/models-gateway` | not found (new package, below the reporting floor) |

"Not found" is not zero: the downloads API has no row for a package that is too
new or had no downloads in the window.

## Not measurable here

The docs site is static GitHub Pages with no analytics, so page visits have no
number. The announcement half of A-09 — the blog post and the 0.2.0 announcement —
is host-side and owner-gated (see the review's O items); it is not part of this
baseline.
