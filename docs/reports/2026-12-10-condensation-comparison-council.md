# 2026-12-10 — Condensation council: native condensation vs the two auto-compact repos

**Contract**

- **Role:** the council record that answers the owner's comparison question and prepares the Phase 5
  design (T-106) for a native, configurable condensation policy.
- **Mutability:** pinned to the revision it was written at; a later correction is a new dated entry or
  report, never a rewrite.
- **Read when:** designing or implementing T-106/T-107, reviewing the condensation defaults, or
  comparing this package's compaction with `dsh-autocompact` / `auto-compact`.
- **Update when:** a ruling here is superseded; record the supersession, do not edit the history.

- **Status:** ruling delivered 2026-12-10T18:40+03:00; implementation awaits the owner's yes on defaults.
- **Owner:** lead. **Authority:** Qiyas-council, merged mode C, six seats, one round. Seat memos:
  `.dsh/nativebench/2026-12-10/condensation-council/` (`00-brief.md`, `01`–`06`, `07-verdict.md`).
- **Inputs pinned:** `packages/core/src/agent/{agent-options.ts,multi-step-agent.ts,loop-helpers.ts}`,
  `packages/core/src/memory/{memory.ts,steps.ts}`, `packages/core/src/events.ts`,
  `packages/core/test/condensation.test.ts`, plugin `E:/dsh-plugins/dsh-smolagents/src/bridge/runner.ts`,
  local `dsh-autocompact` clone, local copy of `ahmadmhmdsy/auto-compact` README, in-tree OpenHands
  condenser. Core 0.3.0 and plugin 1.1.0 are published/immutable; changes belong to 0.4.0/1.2.0.
- **Process note:** six seats ran read-only and offline. The only measurements are the scripted,
  simulated Step Zero (`bench/step-zero.test.ts`, `bench/results.json`); no provider call, install or
  network run was made. No vendor cost figure is adopted as a default. Dissents are recorded in §8.

## The question

The owner asked whether `AgentOptions.condensation` / `maybeCondense()` delivers the same result as
`alshahia/dsh-autocompact` and `ahmadmhmdsy/auto-compact`; if most of it exists, what is missing and
what can be adapted so a package run is **cheaper per task and configurable** — auto-compact or
auto-summarize at a limit, never let a task's price skyrocket, and no hardcoded threshold where the
value can be configured.

## Short answer

**No — not the same result.** Native condensation is the same **design class** as
`dsh-autocompact` and the in-tree OpenHands condenser — engine-owned, non-destructive
tombstone/projection, config-driven — and it is structurally incomparable to `auto-compact`, which is
a Claude Code hook plugin because the host owns compaction. Native is **safer than both** on the
stored run and **weaker than both** on knowledge retention and cost governance. It is a correct
projection primitive, not yet a cost-controlled compaction product. The missing parts are policy,
accounting and wiring, not architecture, so they can be added additively (0.4.0) without replacing
the seam. Step Zero shows the mechanism does cut simulated payload hard (−58.6% total tokens in E1)
and that it currently fails the two tests that make that a cost win: a needed fact is lost by the
default summary (E2), and model-summarizer spend is invisible (E3, ~48% under-reported in the
simulated fixture). A naive gate would also compact below its cache-aware break-even (E4: 2 remaining
calls naive vs ~7 cache-aware; E5 leaves a ~3,205-token recent-step floor).

## What the native seam is today (grounded)

- Opt-in, off by default: `AgentOptions.condensation` with required `softLimit`/`hardLimit`,
  optional `keepRecent` (default 4), `summarize`, `estimate`
  (`agent-options.ts:75-80,166-180`); called once per step boundary
  (`multi-step-agent.ts:1093,2565-2611`).
- Trigger is one combined check: fires at `min(softLimit, hardLimit)`; "hard" only when
  `size >= hardLimit`; a soft summarizer throw defers silently; a hard throw falls back to the
  count-only `deterministicSummary` (`loop-helpers.ts:69-71`).
- Candidates: oldest non-forgotten `action` **and `planning`** steps, keeping the newest
  `keepRecent`; task/system/message/final answer are never forgotten; if nothing is forgettable the
  method returns silently.
- Default size estimate: `ceil(chars/4)` over message text; system prompt includes CodeAgent tool
  descriptions, but media parts, ToolCallingAgent tool schemas and tool-call arguments are not counted.
- Projection: every step stays stored; `forgottenIds` hides them; each condensation renders as
  `"Earlier steps, condensed:\n" + summary` before the survivors
  (`memory.ts:145-158`); `CondensationStep {summary, forgotten, trigger}`; event
  `memory.condensed {forgotten, summary, trigger}`.
- Gaps: no summarizer-usage accounting; no compaction count/cost; no payoff gate or cap; no tail-token
  retention; no window ratio, per-model value or live config; no archive/pointer/recall; no
  validation of limits; no resumed-loop no-double-condense witness; bridge child built **without**
  `condensation` (`runner.ts:474-485`), so the paying path cannot condense at all.

## Side-by-side

| dimension | native `condensation` | ahmadmhmdsy/auto-compact | alshahia/dsh-autocompact |
|---|---|---|---|
| owns the loop | package loop | no — Claude Code host | yes — DSH compaction engine |
| trigger | absolute estimated tokens, `min` | host window (env/settings, fallback 200k); ratios advisory | ratio × routed window and/or absolute tokens, per-model presets |
| retention | whole action/planning steps, newest 4 | host span; plugin archives | tail ratio/tokens, clamped |
| summary | count-only default; caller hook, unmetered | host summary steered by injected instructions | LLM summary + archive pointer |
| failure | soft defer; hard silent count fallback | hooks fail open | retries |
| archive/recall | none reachable to the model | verbatim + BM25 recall skill | verbatim + pointer + `session_memory` recall |
| accounting | turn usage only; summary spend invisible | per-session ledger, cache-priced, per-compaction net/payoff | metering only; no published ledger |
| configuration | constructor-time only | user/project JSON, modes, commands | live volatile config, GUI, per-model |
| stored-run safety | strongest (stored, pure projection, deterministic) | host-owned | archive-before-drop |
| product wiring | none (bridge passes nothing) | n/a | mounted engine |

## Ruling on the three axes

**(a) Knowledge — strictly weaker.** The default summary carries only a count; the stored steps are not
reachable by the model. E2: a fact carried by an observation survived with condensation off, came back
**LOST** after three deterministic soft condensations, and survived a content-bearing summary. The
repos keep a steered or model summary and a verbatim archive/recall path. Native is equal only when the
forgotten content was irrelevant to the task.

**(b) Cost — cheaper only sometimes, and currently unmeasurable.** In the scripted E1 fixture
(12 steps, simulated usage) deterministic condensation cut simulated total tokens 28,460 → 11,795
(−58.6%) and max per-call input 3,941 → 911 (−77%). But E3: a model summarizer's 624 simulated tokens
are absent from `tokenUsage`, `budget` and `cost` — reported 9,789 µUSD vs 18,969 µUSD
provider-style (~48% under-report). E4: with the package's dated anthropic row used as an arithmetic
assumption, the cache-blind break-even is 2 remaining calls while a cache-aware view needs ~7 (summary
size dependent; 13–27 calls for a 3,000-token summary); below break-even a compaction **raises**
simulated cost. E5: a recent 6,000-char observation survives whole-step dropping and leaves ~3,205-token
calls. A failed task costs a rerun and dwarfs any saving. These are simulated fixtures, not provider
measurements; they establish direction and the need for a gate, not a savings percentage.

**(c) Safety — stronger than both.** Steps stay; the projection is pure and replay-identical; tool-call
and observation render from one ActionStep, so whole-step dropping cannot split a pair; task, system
prompt and messages are protected. Weaknesses: the hard fallback is silent erasure (indistinguishable
from a summarizer outage), there is no compaction bound, and "resume never condenses twice" is
code-inferred rather than witnessed by a resumed-loop test.

## Gaps ranked by cost-per-task impact

1. **Invisible summarizer spend (blocking).** A model `summarize` bypasses `tokenUsage`,
   `RunBudget`, the cost limit, `RunResult`, the event and the bridge echo; the run can exceed its
   paid ceiling silently.
2. **No payoff gate or compaction budget.** No cap, interval, skip record or cost test; over-limit
   states can re-fire every step (treadmill), each firing paying summary output and a cache rewrite.
3. **Whole-step retention floor.** Retention stops at `keepRecent`; a huge recent step or ≤4
   candidates keeps the next call over the limit, and a silent return passes the hard limit.
4. **Count-only default, no archive/recall.** Information loss becomes rework or task failure (E2).
5. **No window-relative trigger, per-model value or live config.** Absolute-only and constructor-time;
   users must hand-compute thresholds, the hardcode the owner vetoed.
6. **The bridge cannot condense.** `runner.ts:474-485` builds the child without `condensation`.
7. **Estimate blind spots.** Media (0 counted), ToolCallingAgent tool schemas and tool-call arguments.
8. **Observability/validation gaps.** No sizes, step index, summary tokens, usage or compaction count;
   no skip/defer event; invalid limits accepted; summaries accumulate unmerged.

## What to adapt (recommended 0.4.0, additive)

Principles: keep the seam and the non-destructive projection; account first; every threshold
configured, with documented and overridable defaults; unknown price never treated as zero; no fs or
process in core; off by default; no model-visible knob.

1. **Accounting (blocking).** `summarize` may return `{text, usage}`; the loop adds that usage to
   `context.usage` exactly once, spends it against the budget before the next model call, carries it
   on `CondensationStep.usage`, reports `RunResult.condensations {count, usage, cost, basis}`,
   extends `memory.condensed` with `{stepIndex, estimatedBefore, estimatedAfter, summaryTokens,
   usage, forced?}`, and includes it in the bridge `run.json` success and failure paths.
2. **Guards and payoff.** Configurable `maxCompactionsPerRun`, `minStepsBetween`,
   `minRemainingSteps`, and a **token-based** payoff gate by default (`saved input >= ratio ×
   summary cost`); a cost gate only when a price row prices the route, otherwise `basis: "unknown"`.
   A skip emits `memory.condense.skipped` with the numbers. Cache assumption is explicit and
   deployment-owned: core defaults to `ignore`; a deployment may state append-only caching.
3. **Trigger.** Absolute limits stay first-class; optional `softRatio`/`hardRatio` resolve over a
   window supplied by `ModelCapabilities.contextWindow` when an adapter declares it, else by an
   explicit `trigger.windowTokens`; a ratio without either is a construction error. Validate
   positivity, finiteness and `soft <= hard`; legacy config resolves bit-identically to 0.3.0.
4. **Retention.** `retain {keepRecentSteps?, tailTokens?}` using whole newest steps only in 0.4.0
   (never split an ActionStep); document the largest-surviving-step floor. Splitting/pruning is 0.5.0
   with tool-pairing tests.
5. **Summary.** Deterministic stays the default; a built-in model summarizer is opt-in, uses a fixed
   checkpoint template (goal, state, decisions, errors/paths/commands verbatim, verified vs not, next
   step), is bounded by `maxOutputTokens`, and returns usage. The hard-failure fallback becomes a
   bounded **structured checkpoint** extracted deterministically from the forgotten steps, with the
   count-only text kept as a legacy option.
6. **Archive/recall at the edge.** An injected store seam in core (no fs): before hiding, a consumer
   can persist the forgotten span and return a pointer appended to the summary; the plugin implements
   the filesystem archive and a recall tool over it (reusing the run directory), never core.
7. **Bridge wiring and echo.** The plugin row gains a 1:1 numeric/enum `condensation` block (off by
   default; functions and model objects are not row-configurable; `kind:"model"` uses the child's own
   model so usage lands in the child ledger), passed into the child at `runner.ts:474-485`; echo the
   applied config, compaction count, summarizer usage, cost/basis and per-compaction before/after.
   Per-run read now; document that a row edit needs the existing restart.
8. **Estimate.** Default should count tool-call arguments (and optionally tool schemas via an
   estimate context) so the trigger does not fire late; media handling stays documented as a bias.

Release sequence: offline 0.4.0 + tests + Step Zero re-run → owner release yes → publish, plugin
1.2.0, reinstall, restart → one owner-paid A/B. The A/B arms are off / deterministic / model summary
with accounting, same route and tasks, per-run processed tokens, calls, wall, cost basis, compactions
and task success; no pooled rate from n=1 and no provider percentage copied from this simulation.

## What must be measured before acceptance

- E2 behavioural: off survives; count-only fails; content summary survives (already recorded).
- E3 equality: reported usage = instrumented model calls including the summarizer, exactly once.
- E4: zero firings below the measured break-even unless explicitly forced; priced vs token basis
  echoed honestly.
- E6/E7: repeat-condensation count bounded by the configured cap/interval; no treadmill.
- E8: invalid-config matrix (NaN, zero, negative, `soft > hard`, ratio without window) rejected at
  construction with the field named.
- Then the real A/B with a pre-registered task set and acceptance thresholds; simulation numbers are
  evidence of direction only.

## Dissent and limits

- Council consensus: not the same result; accounting blocks any model summarizer; off by default; no
  fs in core; wire the bridge; no hidden thresholds.
- Recorded disagreements: whether the payoff gate defaults on before a paid measurement (bench and red
  team lean "measure first", engineer and expert lean "token gate on"); count-only vs structured
  checkpoint fallback; `windowTokens` in policy vs `ModelCapabilities` vs both; archive in 0.4.0 or
  after the first A/B. The Maestro ruling above takes: token gate on, structured checkpoint fallback,
  capability-else-explicit window, archive seam in 0.4.0 with filesystem work in the plugin.
- Not verified: provider cache/TTL behaviour and whether the bridge model preserves a prefix cache;
  real summarizer fidelity; whether the DSH config service allows live re-read; commit ordering around
  a condensation (crash window); no provider-measured numbers of any kind.

## Owner decisions requested

1. Keep condensation **off by default** and require an explicit trigger to enable it? (council: yes)
2. Default summary when enabled: deterministic / structured checkpoint / built-in model — model opt-in
   with usage counted? (council: deterministic default, model opt-in, structured checkpoint fallback)
3. Token payoff gate **on by default** for token-costing summarizers, cost gate only when priced?
   (council split; Maestro recommends yes on token basis)
4. Window source: `ModelCapabilities.contextWindow` when declared, else explicit
   `trigger.windowTokens`? (council: yes, both)
5. Archive/recall: injected store seam in 0.4.0 plus filesystem archive/pointer/recall in the plugin?
   (council: yes)
6. Implement the design offline in 0.4.0 now, then ask separately for release/reinstall and the one
   paid A/B? (next work item after the owner's yes)
7. Defer tool-result splitting/pruning and rolling summaries to 0.5.0? (council: yes)

## Evidence index

- `.dsh/nativebench/2026-12-10/condensation-council/07-verdict.md` — Maestro ruling and design draft.
- `01-native-anatomy.md` — exactly what the seam does, with 23 cited claims and dissents.
- `02-expert.md` — "same result" on three axes; classification; block list.
- `03-engineer.md` — C1–C7 change cards, accounting merge, ordered 0.4.0 sequence.
- `04-red-team.md` — attacks (treadmill, invisible spend, silent erasure), measurement rules.
- `05-naive-user.md` — consumer verdict, deployment row and README lines.
- `06-benchmark.md` — Step Zero methodology, E1–E5 numbers, real-A/B acceptance.
- `bench/step-zero.test.ts`, `bench/results.json` — the only measurements made for this ruling.
