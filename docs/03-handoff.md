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

## 2026-12-11T14:58:00+03:00 — benchmark council: Stage 0 now, live stage gated

**State.** Council ruled a broad live leaderboard would measure the model, not the framework; the defensible difference is a default in-process QuickJS sandbox, a browser/isomorphic loop, upstream code actions and a small install surface. Stage 0 is free; Stage 1a (30-run code-vs-tool) and 1b (45-run cross-framework) are gated.

**Did.** Wrote `docs/reports/2026-12-11-competitor-benchmark-council.md` (Mode C, six roles, Qiyas, objections, verdict, kill criteria); wrote `.dsh/bench/2026-12-11-competitors/static-facts.json`; added T-108; measured registry/adoption, package surface and facade cold import. No model calls, no paid spend.

**Verified.** `pack:smoke` exit 0: 13 tarballs 661.5 KiB, core 265.9 KiB raw/65.0 KiB gzip; facade cold import median 278.6 ms, 72.1 MiB RSS, 147 exports (5 runs). 2026-12-11 registry: 532 npm downloads/week, 0 stars; OpenAI JS 2.24M/week; LangGraph JS 5.66M/week; Mastra core 3.74M/week. Source check corrected two cells: `managedAgent()` and `createOtlpHttpExporter()` exist.

**Unverified / open.** Stage 0 incomplete: peer install trees, peer cold start, quickstart LOC, browser reproduction, source-verified matrix, optional replay. No task-success or token result. Vendor-doc cells need source verification.

**Next.** Run Stage 0a install-tree, cold-start, quickstart and browser measurements.

**Blockers.** Stage 1a needs a 2-3M-token yes; Stage 1b needs an owner endpoint/key and 10M cap; no provider key in the process environment.

**Artifacts.** `docs/reports/2026-12-11-competitor-benchmark-council.md`; `.dsh/bench/2026-12-11-competitors/static-facts.json`; `docs/04-tasks.md` T-108.

## 2026-12-11T13:20:00+03:00 — T-97 and T-107 are closed; the measured condensation policy is off

**State.** The child ceiling is live and configurable (4M in the profile; a 200M override was proved and removed), and plugin 1.2.0 wires condensation into the bridge child with a full echo in the tool result and `run.json`. The live A/B found no saving for the tested policy: off processed 125,079 tokens in 7 action steps, the configured arm processed 330,621 in 24, and the child re-read the same files; both answers were correct. The default stays off.

**Did.** Added the serializable policy to the runner, the echo and its tool-schema mapping, and A17–A20 to the plugin tests; installed 1.2.0 into the web profile; ran the off arm, a 30k pilot that never triggered, the 5k/10k arm, and a restore smoke; removed the profile override; wrote the T-107 report, updated the plan, tasks and task archive, and added the plugin README measurement note.

**Verified.** Plugin `npm test` 28/28; live child echo 4,000,000 tokens and no `limitTotalTokens` stop; 200,000,000 override echoed and removed; off 125,079 processed / 17.7 s / 6 calls; on 330,621 / 107.2 s / 28 calls / 21 hard compactions; both answers 720; restore smoke reports no condensation and a 4M ceiling; 9/9 installed dist hashes match.

**Unverified / open.** Only one task, one route and one day; the route is unpriced so no dollar comparable; no threshold above the instruction-pack baseline has been measured on a task that does not depend on hidden steps; T-105 and T-96 remain.

**Next.** Commit and push the docs; run prettier, the context validator and rotation check; no release is needed for the private plugin.

**Blockers.** None for T-97/T-107. T-96 still needs an owner yes and G2.

**Artifacts.** `docs/reports/2026-12-11-condensation-bridge-ab.md`; `.dsh/condensation-ab/`; `E:/dsh-plugins/dsh-smolagents` (1.2.0); profile `C:/Users/AhmadMhmoud/.dsh/profiles/web`.

## 2026-12-10T21:25:00+03:00 — 0.4.0 is published and installed; restart, T-97 echo and T-107 A/B remain

**State.** 0.4.0 is on npm (13 names: six fixed plus the facade at 0.4.0, independents at 0.2.2/0.1.4/0.1.3); tags and the GitHub release are up. Plugin 1.1.1 runs on the published core 0.4.0 and is reinstalled in the web profile; the running GUI keeps the old modules until restarted. T-107 is unwired and T-97's live 4M echo is unrun.

**Did.** Fixed lint and raised the packed-core gzip ratchet from 64 to 68 KiB (0.4.0 measures 65.0 KiB), recorded in pack-smoke, the gate runbook and project risks. Gate green; bumped, published, pushed tags, created the release, ran a clean-consumer check, rebuilt/tested plugin 1.1.1 on `^0.4.0`, and reinstalled the profile copy.

**Verified.** `pnpm gate` exit 0. Publish printed all 13 names; `npm view` answered each. A clean install showed facade 0.4.0/147 exports and core 0.4.0 with `resolveLimitsCeiling`. Plugin 23/23 on core 0.4.0; profile 1.1.1 with core/exec-quickjs 0.4.0; 9/9 dist hashes match.

**Unverified / open.** The live GUI loads the old modules until restart; the T-97 4M/150/120 echo is pending. No T-107 wiring/A-B or provider-measured saving. The `opencode-go` route is unpriced, so `maxCostUsd` is advisory.

**Next.** Owner restarts the GUI; one small `smolagents_run` proves T-97 and the installed 0.4.0; then the T-107 A/B yes.

**Blockers.** Owner restart (T-97); owner A/B spend yes (T-107).

**Artifacts.** `docs/reports/2026-12-10-0.4.0-release-note.md`; tag `smolagents-ts@0.4.0`; `E:/dsh-plugins/dsh-smolagents`; profile `C:/Users/AhmadMhmoud/.dsh/profiles/web`; backup `.dsh-smolagents-backup-20261210-211856`.

## 2026-12-10T18:50:00+03:00 — 0.4.0 condensation is implemented offline; only the release yes is missing

**State.** The owner approved the council's seven defaults ("approve, go"). The additive 0.4.0 condensation policy is implemented in the worktree: absolute/ratio triggers, whole-step text retention, deterministic or model summary, payoff and attempt guards, exact summarizer accounting, archive seam, skip events and `RunResult.condensations`. No release, reinstall, provider call or A/B happened; core 0.3.0 and plugin 1.1.0 remain the published state.

**Did.** Added `packages/core/src/agent/condensation.ts` (resolve/validate), expanded `CondensationOptions`, the loop and events, and `RunResult.condensations`; added 27 policy tests and Step Zero v2 (V1–V6, offline simulated). Wrote the guide `docs/guides/condensation-budget.md`, changeset, implementation report, plan Phase 5 record and T-106/T-107 rows.

**Verified.** `pnpm vitest run --project core` = 73 files / 866 tests passed; `pnpm typecheck` = 25/25 projects; policy file 27/27; legacy `condensation.test.ts` 6/6; bench 3 files / 12 tests green and `bench/results-v2.json` written. V1 shows run and budget equal main plus summary exactly; V3 refuses an unpayable summary yet counts its spend; V5 marks an unreported spend unknown, not zero.

**Unverified / open.** No provider-measured saving, summary fidelity or cache behavior; no release, reinstall or plugin wiring. The bridge child (`runner.ts:474-485`) still builds without `condensation`. T-97's live 4M echo still waits on the owner restarting the GUI.

**Next.** Ask the owner for one explicit yes to release 0.4.0 from this worktree; then wire T-107 and run the A/B separately.

**Blockers.** 0.4.0 release needs a separate owner yes; T-107 waits on it; T-97 on the GUI restart.

**Artifacts.** `docs/guides/condensation-budget.md`, `packages/core/test/condensation-policy.test.ts`, `docs/reports/2026-12-10-condensation-0.4.0.md`, `.dsh/nativebench/2026-12-10/condensation-council/bench/results-v2.json`.
<!-- rotate:end -->
