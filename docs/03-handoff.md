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

## 2026-12-10T18:45:00+03:00 — condensation council ruled: native is safer, not the same result; the 0.4.0 design awaits the owner's yes

**State.** Six offline seats ruled native `condensation` is not the same result as `dsh-autocompact` or `auto-compact`. It is the same design class as dsh-autocompact (engine-owned, non-destructive), safer on the stored run, weaker on knowledge and cost; auto-compact is host-owned and not portable. Step Zero (simulated): E1 −58.6% total tokens, E2 loses a needed fact, E3 summarizer spend invisible (~48% under-report), E4 break-even 2 naive vs ~7 cache-aware, E5 ~3,205-token floor. No code changed; T-106 awaits the owner's yes on defaults.

**Did.** Ran Step Zero (E1–E5, 5/5 pass), wrote `00-brief.md`–`07-verdict.md` under `.dsh/nativebench/2026-12-10/condensation-council/`, the comparison report, refined plan Phase 5 and T-106/T-107, and updated T-106's evidence.

**Verified.** `bench/step-zero.test.ts` 5/5 green offline; `bench/results.json` written; no provider call or install; no package test run (no package file changed).

**Unverified / open.** No provider-measured number; real summarizer fidelity; provider cache/TTL; DSH live config; commit-order crash window; the bridge builds the child without `condensation` (`runner.ts:474-485`).

**Next.** Owner answers the report's seven default questions; then implement 0.4.0 offline (accounting first).

**Blockers.** Owner yes on defaults (T-106); a separate 0.4.0 release yes; T-97 GUI restart still open.

**Artifacts.** `docs/reports/2026-12-10-condensation-comparison-council.md`, `.dsh/nativebench/2026-12-10/condensation-council/07-verdict.md`, `.../bench/results.json`.

## 2026-12-10T16:35:00+03:00 — 0.3.0 is published and the profile copy is reinstalled; the restart and live echo remain

**State.** `smolagents-ts@0.3.0` and its twelve scoped packages are on npm: the six fixed-group names at 0.3.0, `exec-pyodide`/`models-gateway`/`react-ui`/`retrieval` at 0.2.1, the CLI at 0.1.3, and `mcp`/`exec-remote` at 0.1.2. The release commit is `7b980de`, its tags are pushed, and CI on it was green. The plugin is 1.1.0 on `@smolagents-ts/core@0.3.0`; the web profile's installed copy carries the 4M/150/120 row and the new runner. The running GUI still holds 1.0.1 until the owner restarts.

**Did.** Ran the full gate (green after moving two local scratch scripts out of lint scope), bumped and published 0.3.0, pushed tags, verified the registry from a clean consumer (facade VERSION 0.3.0, 147 exports; core VERSION 0.3.0 with `resolveLimitsCeiling`), reinstalled the plugin and the profile copy, and recorded the evidence.

**Verified.** `pnpm gate` exit 0; `git push --follow-tags` pushed the release tags; `npm view` answered every expected version; plugin `npm test` 23/23 against the published 0.3.0; profile `dsh-smolagents` 1.1.0 with `core@0.3.0` and the ceiling row.

**Unverified / open.** The live child run: it needs the owner's GUI restart, then one `smolagents_run` must echo effective 4M/150/120 without a `limitTotalTokens` stop. The `opencode-go` route stays unpriced (`costPricing: unknown`), so `maxCostUsd` is advisory until T-105.

**Next.** Owner restarts the GUI; run the live acceptance and record the installed core version and SHA. Then Phase 3's pre-registration.

**Blockers.** Owner restart; nothing else.

**Artifacts.** `docs/reports/2026-12-10-0.3.0-release-note.md`, `docs/reports/2026-12-10-phase2-ceiling-council.md`, tag `smolagents-ts@0.3.0`, profile `C:/Users/AhmadMhmoud/.dsh/profiles/web`.
<!-- rotate:end -->
