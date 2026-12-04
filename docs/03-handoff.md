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

## 2026-11-12T10:00:00+03:00 — Upstream contribution: #1816 triage comment posted

- Posted the #1816 triage comment. It recommends #2239, which yields the max-steps step that memory holds. https://github.com/huggingface/smolagents/issues/1816#issuecomment-6826104861
- Upstream main is still 96f33fa. None of the watched threads has a reply yet.
- Next: the #1998 draft (section C of reports/upstream-triage-draft.md), on another day and with approval.

## 2026-11-11T18:00:00+03:00 — Upstream contribution: bug triage, #1849 comment posted

- Reproduced three zero-comment bugs on upstream main 96f33fa, offline with a scripted model:
  - #1998: a syntax error repeats the previous step's prints.
  - #1816: a duplicate ActionStep yield, and an UnboundLocalError at `max_steps=0`.
  - #1849: `from_dict` leaks the parent's settings into managed agents, even with no kwargs.
- Compared the 15 competing PRs by diff only. None was run.
- Posted the #1849 triage comment, which recommends #2534, or #2218 if `model=` should reach the children: https://github.com/huggingface/smolagents/issues/1849#issuecomment-6798697894
- Drafts for #1816 (recommends #2239) and #1998 (recommends #2048 or #2111) are in reports/upstream-triage-draft.md. Post them on later days; each needs approval.
- Gotcha: the upstream clone has an untracked `src/smolagents/.claude/` that its .gitignore doesn't cover. Keep it out of PR branches.

## 2026-11-11T08:00:00+03:00 — Upstream contribution: option 5 memory-condensation comment on issue #901 is posted

**State.** Nothing in this repo's packages changed. The owner approved, and we posted a [comment on issue #901](https://github.com/huggingface/smolagents/issues/901#issuecomment-6797764045), naming the TypeScript port in one line. It builds on hegu-1's point (compaction changes what the model sees, not what was recorded). It places compaction at `write_memory_to_messages()` (agents.py:758), which builds every model input. It proposes an append-only `CondensationStep` with covered step ids, soft and hard limits with a fallback summary, keeping the last k steps, and a pluggable summarizer. It links PR #2153 and offers a PR if a maintainer agrees with the shape. On purpose, nothing was posted to the hook threads (#2117/#2654/#2557, vendor-heavy; PR #2126 is open), skills (#1848) or async (#1342).

**Verified.** We read upstream `main` 96f33fa: :684, :832, :1284 and :1646 all go through `write_memory_to_messages`. Nothing was run.

**Unverified / open.** Upstream memory steps have no ids today, so the proposal would add them. No maintainer has replied in any option 5 thread.

**Next.** All 5 options are done. Watch #3135 (for status:accepted, then the test-only PR), #2686, #2687, #3016, #2724, #963 and #901. Any #901 PR waits behind the #3135 PR (one open PR at a time).
<!-- rotate:end -->
