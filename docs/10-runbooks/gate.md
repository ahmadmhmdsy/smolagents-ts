# 10 — Runbook: the quality gate

**Contract**

- **Role:** the procedure that proves a change is good enough to commit.
- **Mutability:** rewrite in place when a stage changes.
- **Read when:** before committing, and before reporting a green result.
- **Update when:** a stage is added, removed, renamed or reordered.

**Why this file exists:** the gate is twelve stages chained by `&&`, so it stops at
the first failure and says nothing about the eleven after it. Knowing the order
turns a red result into a location.

---

## Preconditions

- Node.js 22.12 or newer, and pnpm 12.3.4, both on `PATH`.
- Dependencies installed from the lockfile: `pnpm install --frozen-lockfile`.
- A clean working tree, or a conscious decision to gate dirty state.
- Nothing else: the gate needs no credential and no network beyond the install.

## Steps

    # from the repository root
    pnpm gate

The chain is `scripts.gate` in `package.json`, and it is the same one CI runs:

1. `pnpm typecheck` — all thirteen workspace projects (eleven packages, the
   Vite example app and the docs site), TypeScript with `strict`.
2. `pnpm version:check` — every package's exported `VERSION` literal equals its
   `package.json` version.
3. `pnpm format:check` — Prettier over the scoped surfaces below.
4. `pnpm lint` — ESLint, including the restricted-import boundary rules.
5. `pnpm depcruise` — dependency-cruiser architecture rules.
6. `pnpm test` — Vitest across every `packages/*` project.
7. `pnpm build` — tsup, one config per package.
8. `pnpm publint` — package-shape check on each package.
9. `pnpm attw` — Are The Types Wrong, with `--profile esm-only`.
10. `pnpm ci:check` — proves the workflow still runs these stages.
11. `pnpm pack:smoke` — packs, installs into a throwaway consumer, imports every
    published entry point, prints the packed sizes, and fails past a ratchet ceiling
    on the core entry.
12. `pnpm site:build` — builds the Vite example app and the static docs site.

`format:check` is the newest stage, and its scope is deliberately small: `scripts/`,
`packages/core`, `packages/tools`, the root config files named in
`scripts.format:check`, and the two runbooks this change owns. `.prettierignore`
records the frozen surfaces (`rules/`, `_templates/`, `SOUL.md`, `AGENTS.md`,
`docs/attribution.md`, the licence files and the pointer adapters) and the tree-wide
pass deferred until after release closure: `apps/`, `examples/`, the other packages,
docs prose and the README files are not reformatted yet. Formatting a file outside the
scope is not part of the gate.

### Coverage and packed size (measured, not gated)

The design's coverage floor and bundle-size target are recorded as measurements here,
not enforced as gate stages:

    pnpm coverage      # core line coverage, v8; prints the table and writes coverage/
    pnpm pack:smoke    # after its assertions, prints the tarball and entry sizes

2026-12-04, at the commit that added both stages, on this machine:

    pnpm coverage   -> 72 core test files / 834 tests, exit 0; statements 90.27%,
                       branches 81.90%, functions 94.64%, lines 91.45% over 2,983
                       source lines (2,728 hit)
    pnpm pack:smoke -> 13 tarballs 637.4 KiB total; core dist/index.js 243.5 KiB raw
                       / 59.6 KiB gzip, not minified; facade dist/index.js 0.1 KiB
                       raw / 0.1 KiB gzip (a re-export barrel, not the engine); exit 0

The coverage number is a measurement, not a threshold: O-16 in
`docs/reports/2026-12-04-remaining-work-review.md` decided to measure first, so no
`coverage.thresholds` block is set and no gate stage runs `pnpm coverage`. When a
threshold is added it starts from the number above and ratchets up; the design's 80%
floor is already exceeded on statements, functions and lines on core, not on branches.

The packed-size ceilings are ratchets with about 20% headroom over the measurement
above (core gzip 72 KiB, facade raw 8 KiB), not the design target. The design's
"under 10 kB min+gzip excluding zod" is not met by the measured core entry: 59.6 KiB
gzip without minification, and minification would not close a six-fold gap. That is
recorded as an open residual against risk row R4, not hidden by the ratchet. The
facade's own `dist/index.js` is a re-export barrel, so it measures the barrel, not the
engine; the core line is the engine.

## Verify

The exit code is the result. Nothing else is.

    # PowerShell
    pnpm gate; $LASTEXITCODE

    # POSIX shell
    pnpm gate; echo $?

To keep a log for the report:

    pnpm gate *>&1 | Tee-Object -FilePath .superpowers/gate-output.txt

A healthy tree returns exit code 0, with every test file and test passing, eleven
packages built, and publint clean on eleven packages. Measured on 2026-10-21 at
commit `48cf29d` on the ten-stage chain: exit 0 with 127 test files and 855 tests.
Re-measured at commit `5b5fab8` after `version:check` joined the chain: exit 0 with
134 test files and 945 tests, eleven packages built, publint and attw clean, pack
smoke green (11 tarballs) and the site build green (76 pages).

## Rollback

The gate changes no source file. It writes `dist/` inside each package and a
temporary consumer directory under the system temp folder. To undo a build:

    git clean -fd packages/cli/dist packages/core/dist packages/exec-pyodide/dist packages/exec-quickjs/dist packages/exec-remote/dist packages/mcp/dist packages/models/dist packages/models-gateway/dist packages/react/dist packages/react-ui/dist packages/retrieval/dist packages/smolagents-ts/dist packages/tools/dist

Do not reach for `git clean -fdx`: `-x` also removes the ignored vendored
trees, which are expensive to re-clone.

## Troubleshooting

| Symptom                                    | Cause                                                    | Action                                                              |
| ------------------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------- |
| `ci:check` reports a stage mismatch        | the workflow file and `scripts.gate` disagree            | edit the workflow, because `package.json` is canonical              |
| `pack:smoke` fails while `build` passed    | a published entry point does not resolve from a consumer | read the smoke log; it names the tarball and the import that failed |
| `attw` fails for one package only          | the export map in that package's `package.json`          | fix the export map, then re-run the gate                            |
| `test` discovers fewer files than expected | a package directory with no `vitest.config.ts`           | add the config; the project list is `packages/*`                    |

## Last executed

2026-10-21, on this machine, exit code 0 — the first green run of the eleven-stage
chain, at commit `5b5fab8` (the commit that contains every code and documentation
change the gate exercised; the commit recording this line changes documentation
only). 134 test files and 945 tests passed, eleven packages built, publint and attw
were clean, `ci:check` passed, pack smoke packed, installed and imported 11
tarballs, and the site build produced 76 pages. The full result is recorded in
`docs/reports/2026-10-21-full-project-review.md`. Earlier that day, commit
`48cf29d` passed the ten-stage chain (127 files / 855 tests) before
`version:check` joined it. CI has not run on this tree yet.
