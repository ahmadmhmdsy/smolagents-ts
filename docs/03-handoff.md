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

## 2026-12-04T23:20:00+03:00 — the owner round landed and the example-parity work started

**State.** The executable half of the owner's 2026-12-04 round is done: decisions 0044-0047, coverage floors in the gate, the 64 KiB bundle ratchet, Prettier over the whole tree, provenance pre-registered. T-85 (owner accounts and posting) and T-86 (baseline on 2026-12-09) remain owner-gated; the competitor-example recreations are the only live work (T-84).

**Did.** 0044: only `LICENSE`/`NOTICE` are byte-frozen, and `docs/attribution.md` is live under its own Contract. 0045: the budget error carries the reason alone; the stale `errors.ts` comment is corrected. 0046: `@smolagents-ts/react` is on the core line, `react-ui` separate. 0047: coverage 89/80/93/90 after `test`, core gzip ceiling 72 to 64 KiB with a design erratum, `prettier --check .`, OIDC publish pre-registered for the first non-owner publish. The 438-file pass exposed a malformed single-backtick fence in `docs/plans/2026-10-14-s5-react-layer-plan.md` that made Prettier non-idempotent; repaired, lesson recorded. `.prettierignore` keeps generated trees, surfaces Prettier never touches, the byte-capped claims region, and the byte-compared fixture/guide pair. CI gained `pnpm coverage`.

**Verified.** `pnpm gate` exit 0 (`.dsh/gate-2026-12-04-owner-round-3.txt`): 1706 tests, coverage floors pass, format clean, 13 tarballs, 264-page site. Validator 0 errors / 24 warnings (one duplicate-facts warning from the pass; the baseline re-run is T-86); `rotate --check` 0.

**Unverified / open.** CI on the commit. The parity suite is starting from the fetched upstream matrix.

**Next.** Build and run the parity recreations, then write the honest comparison.

**Blockers.** T-85 owner accounts and posting yes; T-86 calendar.

**Artifacts.** `docs/09-decisions/0044`-`0047`; `docs/10-runbooks/gate.md` stages 3 and 6; this entry.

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

<!-- rotate:end -->
