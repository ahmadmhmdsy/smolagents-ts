# 03 — Handoff (state)

**Contract**
- **Role:** narrative state — where we are.
- **Mutability:** **append-only, newest first.** Never edit or delete a past
  entry. Correct a past entry by writing a new entry that supersedes it.
- **Read when:** session start, before anything else.
- **Update when:** any milestone, incident, decision, or resume point.

**Why append-only:** the value of this file is that it records what was
believed at the time. Editing history destroys exactly that.

---

## Entry format

Copy _templates/handoff-entry.md. Every entry answers:

- **State** — where the project is right now.
- **Did** — what this session actually changed.
- **Verified** — what was checked, with the command and the result.
- **Unverified / open** — what was not checked and what remains.
- **Next** — the single next step.
- **Blockers** — anything gated, and on what.
- **Artifacts** — paths worth opening, as path:line where possible.

## Rotation

The newest entries stay inline, newest first. Older entries move verbatim to
`docs/handoff/archive-2026.md`; rotation never deletes and never rewrites. A new
entry is prepended inside the markers below.

---

<!-- rotate:begin -->
## 2026-12-04T19:20:00+03:00 — the first CI attempt on 9d8e587 failed once on a Windows process test

The first attempt of CI run 47370987941 on 9d8e587 failed one test in the windows job: `packages/exec-remote/test/executor.test.ts` — "does not let a guest print the bare marker to answer the step", assertion `expected undefined to be 'real'` — while the same suite passed twice on this host in the gate. `gh run rerun --failed` then passed, and context (47370987948) and Pages (47373070109) are green on the same commit. No cause was found; if it recurs the process backend's stdout line framing is the place to look. The test never touches the E2B backend, so it is not evidence about the chunk fix.

---

## 2026-12-04T18:55:00+03:00 — the E2B path ran live and found a real bug

**State.** The owner supplied `e2b_token` in `.env`; the live E2B path now passes all five checks (`node scripts/exec-remote-smoke.mjs e2b`: five ok, 2776 ms, exit 0, 2026-12-04) and T-70 closes.

**Did.** The first live run failed two checks: the guest printed its line and the step ended, but no final-answer frame reached the host. Cause: the vendor's `onStdout` callback delivers chunks, not lines, and one chunk carried two lines. The backend parsed every chunk as one line, so a frame in the middle of a chunk never matched. `packages/exec-remote/src/backends/e2b.ts` now buffers and splits chunks on newlines, flushing a trailing line, and a test feeds two lines in one chunk plus a frame split across chunks (exec-remote: 13 files, 110 tests). A patch changeset for `@smolagents-ts/exec-remote` is open.

**Verified.** `pnpm vitest run --project exec-remote` 110 passed / 7 skipped; package typecheck and build; the live smoke five for five; runbook row and docs/02 verification row written.

**Next.** The council's memos on O-08, O-14, O-15, O-16 and the O-10 settings are with the owner for yes/no. Nothing engineering is blocked.

**Blockers.** Owner round T-83.

**Artifacts.** `docs/10-runbooks/exec-remote-live-backends.md`; `.changeset/exec-remote-chunked-vendor-output.md`.

---

## 2026-12-04T18:20:00+03:00 — CI is green on the closing tree: T-82 is done

**State.** Commit 6faca65 is green in CI run 47357006486 (gate on Node 22/24/26, runtime matrix, Windows job, production audit), the context workflow 47357005837, and Pages 47357581162. T-82 closes with this record commit, which is docs-only.

**Did.** Six commits landed the effort: pack truth (`14488a8`), durability/security (`62e70ef`), adoption (`2c3aa26`), record (`ea009a1`), plan status lines (`6e10522`), workspace formatting (`6faca65`). The local gate was exit 0 with 1698 tests passed and 7 skipped; the validator 0 errors / 23 warnings; rotate and selftest clean.

**Verified.** The three workflow runs above on 6faca65; `.dsh/gate-2026-12-04-close.txt`; a clean `git status --porcelain` before this commit.

**Next.** Owner-held items only: the E2B key (T-70), the external announcement (O-15), repository settings (O-10), O-14 and O-08. The goal is complete.

**Blockers.** None engineering.

**Artifacts.** `docs/reports/2026-12-04-close-out-addendum.md`.

---

## 2026-12-04T17:50:00+03:00 — the review is closed: all four tracks landed, the gate is green

**State.** The 2026-12-04 review's tracks are done and 0.2.0 is live. The closing tree's gate is exit 0 (1698 tests passed, 7 skipped), the validator reports 0 errors and 23 warnings, and `rotate --check` and the selftest are clean.

**Did.** Three writers worked disjoint scopes. Truth: D-01 to D-14, Q-08, Q-09, Q-12, six new validator checks, decisions 0042 and 0043 (`docs/reports/2026-12-04-context-pack-truth-pass.md`). Durability: the 12-stage format gate, coverage measured at 90.27% statements, the bundle ratchet, SSRF DNS pinning plus a real local-server test, hosted-tool refusal under approval, and the digest cadence. Adoption: `typedoc` rendered inside `site:build` (626 pages), five guides and the migration page, community files, README refresh, and the adoption baseline. The Lead installed typedoc, kept the record, and ran the final gate.

**Verified.** `pnpm gate` exit 0 (`.dsh/gate-2026-12-04-close.txt`): `format:check` clean, 1698/1705 tests, build, publint, attw, pack-smoke (13 tarballs), docs site 259 pages and typedoc 626. `pnpm install --frozen-lockfile` passes. Validator 0 errors / 23 warnings; `rotate --check` exit 0; `selftest.py` 33/33.

**Unverified / open.** CI on the closing commit is the next reading, not yet taken. Owner-gated: T-70's E2B key, the announcement (O-15), repo settings (O-10), O-14 and O-08. Deliberately deferred: the 406-file formatting pass, A-03/A-06/A-07, a coverage threshold, and the bundle target (59.6 KiB gzip vs "<10 kB", recorded as a residual).

**Next.** Commit the four tracks, push, wait for CI and the context workflow on the final sha, then mark T-82 done and complete the goal.

**Blockers.** Only the owner-held items above; no engineering work blocks the close.

**Artifacts.** `docs/reports/2026-12-04-close-out-addendum.md`, `docs/reports/2026-12-04-context-pack-truth-pass.md`, `docs/reports/2026-12-04-adoption-baseline.md`, `.dsh/gate-2026-12-04-close.txt`.

---

## 2026-12-04T16:20:00+03:00 — 0.2.0 is published

**State.** 0.2.0 is live on npm for thirteen names, tagged, and released on GitHub. `main` is at 216cfd7 and its CI and context workflows are green.

**Did.** Versioned the tree, gated it (exit 0: 1686 tests, 13 tarballs, site 250 pages), committed and pushed the release commit f64cddc and two follow-ups (test stability, handoff rotation), then ran `pnpm changeset publish` at 16:16+03:00, pushed the tags, and created the GitHub release from `docs/reports/2026-12-04-0.2.0-release-note.md`.

**Verified.** The publish printed "Successfully published:" for all thirteen names and "Created git tags."; `npm view` answered 0.2.0 for the ten names and 0.1.2 / 0.1.1 / 0.1.1 for the patches after about four minutes. A clean consumer directory installed the facade (VERSION 0.2.0, 146 exports) and imported `/react`, `/models`, `/tools`, retrieval and models-gateway. CI run 47341109681 succeeded; the context workflow succeeded on the same sha.

**Unverified / open.** No live model-provider call was made for this release, the browser Pyodide path is still unproven, and T-70 still has no E2B key. The validator now reports 28 warnings locally, two of them from duplicate sentences in the generated changelogs.

**Next.** Open T-79 (context-pack truth), T-80 (durability and security residuals) and T-81 (adoption surface) in parallel with disjoint write scopes; T-82 closes the record.

**Blockers.** None.

**Artifacts.** https://github.com/ahmadmhmdsy/smolagents-ts/releases/tag/smolagents-ts%400.2.0, `.superpowers/publish-0.2.0.log`, `docs/10-runbooks/publish-0.1.0.md`, `docs/reports/2026-12-04-0.2.0-release-note.md`.

---

## 2026-12-04T15:45:00+03:00 — 0.2.0 prepared: blockers cleared, gate green

**State.** 0.2.0 was ready to version, not yet published. Nine changesets resolved to 0.2.0 for ten names and patches for the CLI, exec-remote and mcp; the local gate was green.

**Did.** Applied the review's P0 set: ws override (GHSA-37g9-w4hg-h9qr), `.claude/` and `/reports/` in `.gitignore`, 120 s Pyodide test and hook timeouts, `check-ci.mjs` asserting all four CI jobs, and changesets for the plugin host and the Gemini fixes. Wrote the review, the finish plan (T-78 to T-82), the runbook's 0.2.0 amendment and the release-note source.

**Verified.** audit --prod clean; ci:check 4 jobs; gate exit 0 (1686 tests, 13 tarballs); docs-site 25/25; validator 0 errors, 26 warnings; selftest 33/33.

**Unverified / open.** No CI run yet at that point, no live provider call and no registry publish; browser Pyodide unproven; T-70 has no E2B key.

**Next.** Version and release.

**Blockers.** None; the npm token sits in the gitignored `.env` as `npm_token` and was verified with `npm whoami`.

**Artifacts.** `docs/reports/2026-12-04-remaining-work-review.md`, `docs/plans/2026-12-04-finish-0.2.0-plan.md`, `docs/reports/2026-12-04-0.2.0-release-note.md`.

---
<!-- rotate:end -->
