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

## 2026-12-05T18:57:00+03:00 — CI, context and Pages confirm the demo commit

**State.** `2dac70a` carries the demo layer (nine demos, the runner, the scripts, README, WALKTHROUGH, the `tsx` devDependency and the lockfile) and is green on all three workflows.

**Did.** Pushed `abc3cc3..2dac70a`; no code changed after the gate run recorded in the entry below.

**Verified.** CI 47538620153 (3m49s), context 47538620198 (11s) and Pages 47538986849 (40s) all success on `2dac70a`.

**Unverified / open.** Nothing for this change. T-87's two contracts remain open.

**Next.** T-87: decide MCP `structuredContent` validation and the per-run executor factory.

**Blockers.** None.

**Artifacts.** `examples/upstream-parity/README.md`; `examples/upstream-parity/WALKTHROUGH.md`; commit `2dac70a`.

## 2026-12-05T18:48:00+03:00 — the nine recreations are runnable demos with a walkthrough

**State.** `examples/upstream-parity` now has a second, human-facing layer beside the 25 tests: nine runnable demos, a shared transcript printer, a runner with a pass/fail summary, package scripts and a walkthrough. `abc3cc3` carried the tests; this session adds the demo layer and leaves T-87 (the two open contracts) pending.

**Did.** Added `demo/transcript.ts` (banner, step walker, usage, trace printer, direct-run guard), `demo/01`–`09` mirroring each recreation's run order, `demo/run-all.ts` (runs all, `--only=` filter, non-zero exit on failure), `demo:*` scripts and `tsx` as the example's devDependency; expanded `README.md`; added `WALKTHROUGH.md` with per-example upstream/question/run/what-to-watch/substitution sections; formatted the lockfile.

**Verified.** `pnpm --filter example-upstream-parity run demo`: 9/9 completed, exit 0. `pnpm vitest run --project example-upstream-parity`: 9 files, 25 tests, exit 0. Example typecheck and `pnpm exec eslint examples/upstream-parity` exit 0. `pnpm gate` exit 0 (`.dsh/gate-2026-12-05-demos.txt`): 208 files / 1,724 passed + 7 skipped, coverage 72 files / 834 tests, 13 tarballs 639.0 KiB, 265-page site.

**Unverified / open.** CI/context/Pages on this sha (checked after push). A demo's transcript is not asserted — the 25 tests stay the proof layer, so a demo can drift if both are edited apart. T-87 remains open (MCP structuredContent validation; per-run executor factory).

**Next.** Push and watch the three workflows; then settle T-87's two decisions.

**Blockers.** None for this work; T-85/T-86 remain owner/calendar gated.

**Artifacts.** `examples/upstream-parity/README.md`; `examples/upstream-parity/WALKTHROUGH.md`; `examples/upstream-parity/demo/run-all.ts`; `docs/reports/2026-12-04-example-parity.md`.

## 2026-12-05T00:25:00+03:00 — the parity work is committed green and CI confirms it

**State.** 58ed181 carries T-84: nine upstream examples recreated offline under `examples/upstream-parity` (9 files, 25 tests), the dated parity report, the README, the corrected MCP comment, T-84 archived and T-87 opened for the two contracts the report leaves open. Gate and all three workflows are green on that sha.

**Did.** Committed 32 files (2,816 insertions): the example project, the report and README, the `structuredOutput` comment correction in `packages/mcp/src/parameters.ts`, the handoff/tasks/memory records, and the lockfile importer. Pushed to main.

**Verified.** `pnpm gate` exit 0 (`.dsh/gate-2026-12-04-parity.txt`): 208 files / 1,724 passed + 7 skipped; coverage floors pass; format clean; 13 tarballs, 639.0 KiB; 265-page site. Validator 0 errors / 25 warnings; `rotate.py --check` exit 0. CI 47424574822, context 47424574878 and Pages 47425191148 all success on 58ed181.

**Unverified / open.** No live model, MCP server or benchmark traffic was used; no latency, cost or answer-quality claim. T-87's two decisions are unstarted.

**Next.** Start T-87: decide MCP `structuredContent` validate-vs-pass-through and whether a per-run executor factory makes QuickJS agent reuse repeatable.

**Blockers.** T-85 owner accounts and posting yes; T-86 calendar.

**Artifacts.** `docs/reports/2026-12-04-example-parity.md`; `examples/upstream-parity/README.md`; commit 58ed181.

## 2026-12-04T23:50:00+03:00 — nine competitor examples recreated, measured, and one MCP claim corrected

**State.** T-84 is done: nine of the eighteen examples counted from `huggingface/smolagents` at 96f33fa are recreated under `examples/upstream-parity/` and run offline. The comparison verdict is written and honest: parity on the agent loop, behind on ecosystem breadth, ahead on determinism, default isolation and typing. T-85 and T-86 remain owner/calendar gated.

**Did.** New private example project with nine files and a shared scripted-model helper: multiple-tools, text-to-SQL (node:sqlite), three-provider swap, MCP structured output, managed-agent inspection, async run/stream, BM25 RAG, sandboxed execution, planning (partial — no plan-edit seam). Fixed `packages/mcp/src/parameters.ts`: the structured-output comment claimed validation that the normal tool path does not perform; the pass-through is now asserted instead. README for the example project and the dated report written.

**Verified.** `pnpm vitest run --project example-upstream-parity`: 9 files, 25 tests, exit 0. Project typecheck, ESLint and Prettier clean. Reproduced gaps as assertions: QuickJS one-run dispose blocks a second `agent.run`; schema-violating `structuredContent` passes through unchanged.

**Unverified / open.** Full `pnpm gate` and CI on the commit are not run yet at this entry's time. No live model, MCP server or benchmark traffic was used, so no latency, cost or answer-quality claim is made.

**Next.** Run `pnpm gate`, commit and push the parity work, read CI.

**Blockers.** T-85 owner accounts and posting yes; T-86 calendar.

**Artifacts.** `docs/reports/2026-12-04-example-parity.md`; `examples/upstream-parity/README.md`; `packages/mcp/src/parameters.ts:59`.

## 2026-12-04T23:20:00+03:00 — the owner round landed and the example-parity work started

**State.** The executable half of the owner's 2026-12-04 round is done: decisions 0044-0047, coverage floors in the gate, the 64 KiB bundle ratchet, Prettier over the whole tree, provenance pre-registered. T-85 (owner accounts and posting) and T-86 (baseline on 2026-12-09) remain owner-gated; the competitor-example recreations are the only live work (T-84).

**Did.** 0044: only `LICENSE`/`NOTICE` are byte-frozen, and `docs/attribution.md` is live under its own Contract. 0045: the budget error carries the reason alone; the stale `errors.ts` comment is corrected. 0046: `@smolagents-ts/react` is on the core line, `react-ui` separate. 0047: coverage 89/80/93/90 after `test`, core gzip ceiling 72 to 64 KiB with a design erratum, `prettier --check .`, OIDC publish pre-registered for the first non-owner publish. The 438-file pass exposed a malformed single-backtick fence in `docs/plans/2026-10-14-s5-react-layer-plan.md` that made Prettier non-idempotent; repaired, lesson recorded. `.prettierignore` keeps generated trees, surfaces Prettier never touches, the byte-capped claims region, and the byte-compared fixture/guide pair. CI gained `pnpm coverage`.

**Verified.** `pnpm gate` exit 0 (`.dsh/gate-2026-12-04-owner-round-3.txt`): 1706 tests, coverage floors pass, format clean, 13 tarballs, 264-page site. Validator 0 errors / 24 warnings (one duplicate-facts warning from the pass; the baseline re-run is T-86); `rotate --check` 0.

**Unverified / open.** CI on the commit. The parity suite is starting from the fetched upstream matrix.

**Next.** Build and run the parity recreations, then write the honest comparison.

**Blockers.** T-85 owner accounts and posting yes; T-86 calendar.

**Artifacts.** `docs/09-decisions/0044`-`0047`; `docs/10-runbooks/gate.md` stages 3 and 6; this entry.
<!-- rotate:end -->
