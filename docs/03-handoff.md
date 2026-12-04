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

## 2026-11-10T17:30:00+03:00 — Upstream contribution: option 4 design comment on PR #963 is posted

**State.** Nothing in this repo's packages changed. The owner approved, and we posted a [comment on PR #963](https://github.com/huggingface/smolagents/pull/963#issuecomment-6770349035), IlyaGusev's tool-images-as-observations PR. It names the TypeScript port in one line. The comment answers aymeric-roucher's 2025-07 accidental-trigger objection with four points: tools opt in, images are collected at call time, the model is checked before the run, and each image stays on its own step. It closes with a list of related threads: #1184, #3025, #3007/#2725, #1368 and #2393. We chose this over a new RFC issue because about 10 media issues are already open and most are claimed.

**Verified.** `repro_opt4.py` (session scratchpad) ran on `main` 96f33fa with a fake model. A 4-step `run(images=[img])` sends 1, 2, 3, then 4 image items, because agents.py:574 puts the run's images on every `ActionStep`. This is the mechanism behind the already-reported #1487 (PR #1439).

**Unverified / open.** The PR #963 branch was not run. The comment says the design is "shipped" in the port, but T-56 is still unmerged on `release/0.2-multimodal`.

**Next.** Option 5, the design RFCs (skills #1848, pre-tool hook #2117/#2654/#2557, memory summary #901/#694, async #1342). Watch #3135, #2686, #2687, #3016, #2724 and #963.
<!-- rotate:end -->
