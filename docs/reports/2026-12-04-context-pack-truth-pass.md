# Context-pack truth pass — 2026-12-04 (T-79)

**Contract**
- **Role:** record — the item-by-item account of the T-79 pass that made the context pack agree with the tree after the 0.2.0 publish, including the follow-ups it could only record.
- **Mutability:** history — a dated record. Correct it by appending a later record, never by rewriting this one.
- **Read when:** checking what the 2026-12-04 review's Track B (D-01 to D-14, Q-08, Q-09, Q-12) actually changed, or why one of its items remains owner-gated.
- **Update when:** never; a later pass writes its own record.

**Prepared:** 2026-12-04 by the truth agent (shared task `task-6`, T-79), on HEAD `216cfd7` with 0.2.0 published from `f64cddc`. Source of the items: `docs/reports/2026-12-04-remaining-work-review.md` sections 4 and 5. Writable scope: the pack documents, records and context-pack metadata; `docs/03`, `docs/04`, `docs/08`, `docs/handoff/`, `docs/tasks/`, `README.md`, `packages/*/README.md` and `docs/guides/` were Lead- or adoption-owned and are reported, not edited.

## 1. Items and where they closed

Status values: **done** — edited in this pass; **recorded** — the item needs an owner or another writer, and its resolution is stated below; **lead/agent** — closed by another writer and verified here.

| Item | Status | Where the change is |
|---|---|---|
| D-01 handoff stale | lead | `docs/03-handoff.md:36` (0.2.0 entry, newest) and the 15:45 entry; the handoff is Lead-owned |
| D-02 `docs/01` contradicts reality | done | package table and key-components rows `docs/01-project.md:119-131`; G1-G7 status table `:82-91`; S6 `:151`; revision rows 10-11 `:219-220` |
| D-03 task board has no next work | lead | `docs/04-tasks.md:44-48` (T-79 to T-82 in progress or pending, T-70 blocked); check `c21` now passes |
| D-04 environment facts stale | done | machine table `docs/02-environment.md:53`, toolchain table `:64-77` (ESLint 10.14.0), both timestamps `:51`, verification row `:199` |
| D-05 plan statuses stale | done | `docs/plans/2026-10-16-release-0.1.0-readiness-plan.md:3`; `2026-10-24-phase-1-execution-plan.md:9`; `2026-10-25-open-decisions-plan.md:11`; `2026-10-31-review-fixes-plan.md:9`; phase 2-6 plans use `done`; `2026-10-22-apply-the-competitor-findings-plan.md:9`; the convention itself is decision `0042` |
| D-06 decision follow-ups never closed | recorded | resolutions in section 3; `0005` and `0002` stay on review item O-14 |
| D-07 `context-pack.json` stale | done | `context-pack.json:5` lists the 14 component ids; `AGENTS.md:108` states the modules directory is conditional; checks `c16` and `c17` read the file |
| D-08 attribution contract contradiction | recorded | not edited: `AGENTS.md:70` (frozen surfaces) and `docs/attribution.md:5` (live) are the owner's call under O-08 |
| D-09 scoped expected sizes stale | done | `packages/core/AGENTS.md:31`, `packages/models/AGENTS.md:34`, `apps/docs-site/AGENTS.md:23` — command and exit code, with the reason the tally is left to the run |
| D-10 memory loop silent | done | `docs/memory/general.md:431` and `:437` (two lessons, dated 2026-12-04); registry `docs/05-memory.md:21` (73 entries, range to 2026-12-04) |
| D-11 validator blind spots | done | `scripts/validate_context.py:60-292` (checks `c16` to `c21`), wired at `:331`; limits recorded in `docs/07-sources-of-truth.md:46`; the `/reports/` policy is `.gitignore:17-19` (Lead) and the source-of-truth row `docs/07-sources-of-truth.md:27` |
| D-12 research records tell half-truths | done | `docs/research/competitors/_synthesis/00-our-baseline.md:184` (post-publication correction); `docs/plans/2026-10-22-apply-the-competitor-findings-plan.md:237` (post-close correction); the README half is adoption's (A-01) |
| D-13 task evidence cites an uncommitted tree | recorded | `docs/tasks/archive-2026.md:52,59,60` still read "uncommitted tree"; the commits are listed in section 4 for the Lead |
| D-14 v2 deprecation policy owed | done | decision `0043`; release-note addendum `docs/reports/2026-12-04-0.2.0-release-note.md:67`; `packages/models/README.md:26-31` names the window and links 0043 (adoption, verified) |
| Q-08 retrieval injection warning | done | `packages/retrieval/README.md:47-56` ("Passages are data, not instructions", guardrails read text only, decision 0034 linked) and `docs/guides/where-behaviour-belongs.md:195` (passages are untrusted text; guardrails see text only) — adoption, verified in the files |
| Q-09 CLI limitation unstated | done | `packages/cli/README.md:85-100` "Known limits": no Space-hosted tools, the interactive menu's `OpenAIServerModel` answer discarded, a headless run parks on approval and resumes with `--resume/--approve` — adoption, verified in the file |
| Q-12 design/code mismatch frozen | done | erratum `docs/design/2026-10-12-smolagents-ts-v1-design.md:1029` |

## 2. The validator

`scripts/validate_context.py` gained six checks, all errors: `c16_manifest` (manifest components and pack version against the tree), `c17_module_paths` (listed modules exist, module directories are listed), `c18_env_schema` (the two `docs/02` tables keep their contract columns), `c19_scoped_counts` (a scoped entry's stated suite size against the test files on disk), `c20_handoff_milestones` (each release note's version appears in the handoff, archive included) and `c21_next_work` (the live task table carries pending or in-progress work). They live in the driver rather than `checks.py` to stay inside T-79's declared write scope, and they run through the same error contract.

Each check was exercised twice on 2026-12-04: once on the real pack, where all six report nothing, and once against a deliberately broken fixture, where each reports the expected finding — `c16` two (components, pack version), `c17` one (missing module directory), `c18` two (both tables), `c19` one ("claims 1 test files; the component holds 12"), `c20` one ("no handoff entry names release 9.9.9") and `c21` one ("the live table names no pending or in_progress task"). The `c19` regex first matched the historical "one file" inside react's expected-result paragraph; it now reads only the first sentence, which is why the fixture and the real pack both come out right.

The final full run of the pass, after A-02's guides landed, exits **0 with 0 errors and 23 warnings**. The 23 are the 28-warning baseline minus the six `docs/02` freshness warnings this pass removed, plus one duplicate-sentence warning from `docs/guides/mcp-client.md` (an adoption file written during the pass, and the same warning kind as the baseline's other duplicate-fact entries; no new kind appeared). The six new checks contribute no finding, and `/reports/` and the nested `.claude/` directories are now ignored, so the walk no longer reaches the drafts.

## 3. Decision follow-ups recorded for D-06

The decision files are frozen once accepted, so a landed checkbox is corrected by this record rather than by an edit inside the record.

| Decision | Follow-up state on 2026-12-04 | Evidence |
|---|---|---|
| 0002 (baseline records) | The dated condition is satisfied by a re-run of the baseline, not by ten Contract blocks: `docs/.baseline.json` carries `review_by: 2026-12-09` and the 14 inherited findings. Why the documents stay unedited is 0002's own reasoning, and whether to shrink the set is an owner question under O-14 | `docs/.baseline.json:3`, `:5-18` |
| 0005 (React surface) | The `autoStart` revisit stays open by design (no consumer need since v1). The version-line question is answered in practice: `@smolagents-ts/react` shipped 0.2.0 inside the fixed group | `.changeset/config.json:5-14`; release note table `docs/reports/2026-12-04-0.2.0-release-note.md:49` |
| 0019 (roadmap) | The owner follow-up is superseded by decision 0038, which records the owner's 2026-11-09 direction (provider fallback, then local runtimes); 0019's frozen line is left as written | `docs/09-decisions/0038-provider-fallback-and-local-runtimes-before-retrieval.md:13`, `:21-27` |
| 0027 (budget ending) | Both follow-ups landed: the typed error and its registry entry exist, `.run()` branches on the limit ending, the dead state value is gone, and the design chapter describes the throw | `packages/core/src/errors.ts:150,511`; `packages/core/src/session/agent-session.ts:552`; tests in `packages/core/test/errors.test.ts` and `child-report.test.ts`; design `:543` |
| 0030 (0.1.0 gate) | All three follow-ups landed: the runbook carries the step-3 correction, the token and recovery rows and the release-note step; T-14 closed and rotated; the first real run is recorded | `docs/10-runbooks/publish-0.1.0.md:3-30`; `docs/04-tasks.md:53-59` |

## 4. What another writer must do

- **O-14** (owner): confirm 0027's sub-choice; state the React line for 0005; decide 0002's baseline after 2026-12-09.
- **O-08** (owner): make the attribution semantics agree — keep the map live and correct `AGENTS.md:70`, or freeze the map.
- **D-13** (Lead, `docs/tasks/archive-2026.md`): the evidence cells should cite the commits that landed the work: T-58 and T-65 `2e03ac7`, T-59 to T-61 `ec7f94a`, T-62 `7ff8e24`, T-63 `fb9f675`, T-64 `77a34f3`, T-66 `18d9c03` — all 2026-10-31. The 1396-test figures cannot be re-run without checking out that tree, so the commit is the honest evidence.
- **Decisions index** (Lead, `docs/09-decisions/README.md`): add rows for 0042 (line `:31` ends the index at 0041) and 0043, per the file's own instruction at `:87`.
- **A-02** (adoption): landed the guides the README links and the retrieval warning sentence Q-08 asks for (`docs/guides/where-behaviour-belongs.md:195`); the validator's link errors are gone. Nothing here waits on T-79.
- **Runbook residual** (Lead): `docs/10-runbooks/publish-0.1.0.md:256` still tells the first operator to replace a "never executed" line, though the first run was 2026-11-13 and the second 2026-12-04; the line is stale but the file is outside T-79's scope.

## 5. Commands run in this pass

| Command | Result |
|---|---|
| `python scripts/validate_context.py --root .` | exit 0; 0 errors / 23 warnings (the acceptance threshold) |
| `python scripts/rotate.py --check` | exit 0, no output |
| `node scripts/check-ci.mjs` | exit 0; `ci:check OK: 4 jobs, node 22/24/26, runtime node/bun/deno, pnpm 12.3.4, 3 release-age exemptions` |
| the six checks called directly on the pack | all return an empty finding list |
| the six checks against broken fixtures | each returns its expected finding (counts in section 2) |
| `git check-ignore -v packages/core/.claude` | `.gitignore:49:.claude/` — the nested directories are ignored now |
| `git ls-files --others --exclude-standard` filtered for `.claude/` | no file |
| `git log --oneline -12 18d9c03` | the 2026-10-31 landing commits cited in section 4 |

Not run, by the task's constraints: `pnpm gate`, a root `pnpm build`, the full test suite, dependency installation, and any live provider, Docker or browser check.

## 6. Unverifiable here

- The historic "1396 tests" evidence of T-58 to T-66: the tree at that revision is not checked out; the commits are cited instead.
- A formal owner statement for 0005 and 0002: recorded as O-14, not invented.
