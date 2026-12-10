# 2026-12-10 — Bridge/package council: fix, improve, expand (Mode C Qiyas)

**Contract**

- **Role:** the council record for the owner's question after the three-rig comparison: what to
  fix, improve or expand in the `dsh-smolagents` bridge and the `@smolagents-ts` package, in what
  order, at what cost, and on what evidence. The executable plan is
  `docs/plans/2026-12-10-bridge-package-v1-1-plan.md`.
- **Mutability:** pinned to the revision it was written at. A later correction is a new dated
  entry or report, never a rewrite of this one.
- **Read when:** working T-97, T-98, T-99, T-101 or T-102/T-103, or asking why the bridge v1 is
  bridge-only.
- **Update when:** a ruling here is superseded; record the supersession, do not edit the history.

- **Status:** done 2026-12-10T12:45+03:00
- **Owner:** lead
- **Authority:** Mode C Qiyas Council, five seats, one revision round. The memos are under
  `.dsh/nativebench/2026-12-10/council/`: `brief.md`, `red-team.md`, `engineer.md`,
  `expert.md`, `bench.md`, `naive-user.md`, `engineer-v2.md`, `red-team-cross.md`.
- **Inputs pinned:** the three-arm report `docs/reports/2026-12-10-package-three-arm-comparison.md`
  (commit `846b5b7`), the plugin tree `E:/dsh-plugins/dsh-smolagents`, the installed profile
  `C:/Users/AhmadMhmoud/.dsh/profiles/web`, the harness checkout `E:/deepseek-harness`.
- **No model calls and no benchmark runs were made by the council.** Every claim below is a
  path:line reading of code or a re-reading of already-written artifacts.

## The question

The comparison showed the harness native loop (7/7) and the bridge (7/7 with the parent finishing
after the child hit the cap) ahead of the raw package (3/7 at the shipped 1M ceiling, 2/7 even at
5M). The owner asked the council: **what do we fix, improve or expand in the bridge and the
package now, and what do we not touch yet?**

The brief asked five questions: the honest minimal v1; which P0/P1/P2 proposals survive; which
changes need a package release; what the cheapest test is that can kill the thesis; and the kill
criteria. The full brief is `.dsh/nativebench/2026-12-10/council/brief.md`.

## Method

Five seats, each writing a memo from its own reading — Red Team (adversarial), Engineer (concrete
change), Expert (seam feasibility), Benchmark Scientist (measurement validity), Naive User (the
owner who already has a working harness). The Engineer then revised its plan v1 into
`engineer-v2.md`; the Red Team cross-examined the revision and the other seats'
concessions in `red-team-cross.md`. The Maestro ruling below is the Lead's synthesis, and where
it overrules a seat the seat's dissent is recorded.

## What the council established (verified corrections to the brief and the comparison)

| # | established | evidence |
|---|---|---|
| C1 | `GenerateOptions.providerOptions` already exists and adapters honour it; the bridge simply drops it. Forwarding `reasoningEffort` is a bridge-only change, not a core API. | `packages/core/src/model.ts:76-89`; `packages/models/src/openai-compatible.ts:43-57,351-368`; DSH `packages/llm/llm/src/types.ts:529-534`; plugin `src/bridge/model.ts:120-145` |
| C2 | The ceiling is not configurable from a deployment. `resolveBudget` clamps to the process-global `RUN_LIMITS_CEILING`; the 5M diagnostic run only worked by writing that exported const. | `packages/core/src/session/budget.ts:23-28,70-76,95-114`; `07-report` §4.2 |
| C3 | The parse-failure branch already writes its reason as the next observation and continues. A repair observation exists; only the cause classification is missing. | `packages/core/src/agent/multi-step-agent.ts:1226-1245` |
| C4 | T-98 is narrower than "the failure path zeroes the header": per-step `timing` is null on the success path too, and the bridge retains no `modelOutput`, so the format tax cannot be tested from its trace. | `src/bridge/runner.ts:247-276`; `stepSummary` at `runner.ts:79-105`; bench X2/X5 |
| C5 | The provider path has no usage field at all; `SubagentResult` carries output/structured/diagnostic/stopReason only. Any cost claim about a routed child is void. | `E:/deepseek-harness/packages/subagent/subagent/src/types.ts:252-278`; `src/provider.ts:19-22` |
| C6 | The README's approval claim is wrong as written: the gate lives in `ToolsService`, and the bridge executes every child tool with `agent: parent`, so the child's calls do traverse the parent gate. This is an untested doc claim; an offline stub test decides it. | `E:/deepseek-harness/packages/core/tools/src/index.ts:1512-1519,1735-1769`; `src/bridge/tools.ts:74-80`; README:81-84 |
| C7 | Recursion is live today, not a T-99 concern. The child plane is the parent plane minus `smolagents_run` only; the preset plane includes `smolagents_delegate`/`subagent`/`subagent_fork`/`workflow`/`ralph`; the provider declares `depthLimit: false`; the preset says `maxDepth: provider-managed` with nothing behind it; nested calls run with the parent agent, so depth never increments. | `src/bridge/tools.ts:38-49`; `src/provider.ts:56`; `cordis.patch.yml:132-139`; `.dsh/nativebench/2026-12-10/evidence/tools-smolagents.json` |
| C8 | The hidden test is stricter than the task prompt. It asserts `new ToolOutputValidationError(message, "structured", "server", value)`, `instanceof MCPToolError`, `.server`/`.value`/`.toolName` and a message regex. The prompt only says "typed `ToolOutputValidationError` carrying tool name and value"; base `bd26cb4` docs state neither the base class nor `server`. Only the solution commit's docs mention the class. | hidden `bench-hidden-task-a.test.ts`; task prompt; `git show bd26cb4:packages/mcp/AGENTS.md`; HEAD `packages/mcp/test/tool-adapter.test.ts:180-199` |
| C9 | The bridge mislabels `steps`: the tool schema says "action steps", but the value is the length of `memory.steps` (task/system/planning/final-answer entries included). The wall default is 600 s, shorter than the comparable raw run's 803.9 s. The installed host row sets only `maxSteps: 60` and `executionTimeoutMs: 180000`. | `multi-step-agent.ts:2492-2508`; `src/bridge/runner.ts:277,302`; `src/tool.ts:26`; `runner.ts:180`; installed `cordis.patch.yml:21-25` |
| C10 | `customInstructions` replaced the bridge's format instruction; the pack must be concatenated after `DEFAULT_INSTRUCTIONS`, never substituted. | `src/bridge/runner.ts:230`; naive fact 7 |
| C11 | The parent's assembled instruction pack is reachable plugin-side: the instruction plugin stores it as `user/message` events with `source.kind === 'agent-instructions'`, and the bridge tool holds `exec.agent.session`. | `E:/deepseek-harness/packages/context/agent-instructions/src/index.ts:48-65` |
| C12 | The bundle preset is a drifted copy of the standard preset (34 ids vs 33; missing the two plugin-market rows); the installed bundle is a byte-identical copy today but nothing records its hash. | expert B7; naive fact 9; `cordis.patch.yml:27-158` vs `packages/bundle/web-app/presets/standard.patch.yml` |

## Qiyas cards (Maestro rulings)

**M1 — The first change is the ledger, not the ceiling.** *Al-Far':* a failed child run returns a
structured result with summed step usage, a measured wall and its artifacts; *Al-'Illa:* every later
number, including the ceiling decision, is wrong by the whole child while the header reads
`{0,0,0}`; *Tanqih:* do not invent a per-step timer (it is null by design), do not put usage in
prose, do not count a failed run as zero. *Conditions:* failure is a value, not a thrown string;
the tool result itself carries the numbers; trace keeps the model reply. Verdict: **must, plugin-only,
free.**

**M2 — Recursion is bounded where the child runs.** *Al-Far':* a hard-coded deny list of delegation
doors in the bridge plus an AsyncLocalStorage depth bound around `runBridge`; *Al-'Illa:* the current
plane lets a child start another child, and the harness depth counter sees the parent agent on every
nested call; *Tanqih:* do not rely on `maxDepth: provider-managed` (no implementation), do not make
the deny list a user knob, keep the provider row mounted but unmounted by any preset tool. *Conditions:*
the ALS bound is tested across a real QuickJS guest host-call await; if it does not survive, the
counter is threaded through `RuntimeConfig`. Verdict: **must, plugin-only.**

**M3 — The child gets the parent's instruction pack, always.** *Al-Far':* collect the
`agent-instructions` messages from the parent session, cap at 64 KB, append after
`DEFAULT_INSTRUCTIONS`, record provenance; *Al-'Illa:* the raw arm and the bridge child run with no
workspace pack while the native loop gets it, and that is a real context gap (even though it is not
the proven cause of the hidden test's contract miss — C8); *Tanqih:* not a knob, never replaces the
format line, never claimed as the reason Task A failed. Verdict: **must, plugin-only, hypothesis
labelled.**

**M4 — The ceiling is a package decision, not a plugin trick.** *Al-Far':* an additive
`resolveBudget(limits, seed, ceiling)` plus a deployment-only `AgentOptions.limitsCeiling`, with a
10M absolute cap and effective values echoed; *Al-'Illa':* a separate package cannot reach an
unexported symbol, and mutating the exported const is a cross-run race; *Tanqih:* no global write, no
per-call/model knob, no widening of every field — `maxTotalTokens`/`maxCostUsd` only, default
undefined is byte-identical. *Conditions:* owner yes, a decision record, a published minor release
(the plugin pins `^0.2.0`, so a 0.3.0 is outside its range and must be bumped anyway), reinstall and
one restart. Verdict: **not v1; v1.1, owner-gated.**

**M5 — The format tax is a cost tax; do not build the converter blind.** *Al-Far':* keep the existing
repair, record every model reply so a corpus exists, make the tool-calling child a row-internal
fallback; *Al-'Illa':* the tax is real but it is not the Task-A failure cause, the bridge trace has no
replies to test a converter, and a text-to-execution converter can execute echoed text; *Tanqih:*
no converter before a 13-positive/6-negative fixture corpus and a never-convert-echo rule; no
`synthetic_tool_call` silently on mutating tools. Verdict: **defer, measure first.**

**M6 — One visible door; the provider door stays mounted and unused.** *Al-Far':* remove the
`smolagents_delegate` row from the preset, rewrite the persona to opt-in, keep the host
`smolagents_run` row as the only entry, keep the provider row reserved for T-99; *Al-'Illa':* the
promise made in the bundle description is violated twice over — the persona forces delegation while
the provider gives no measurable child; *Tanqih:* do not claim T-99 was killed by evidence; record
it suspended with re-entry conditions. Verdict: **must, plugin/preset change + one restart.**

## Verdict on the brief's P0–P4

| proposal | ruling | why |
|---|---|---|
| **P0** T-98 → T-97 → format probe | **SURVIVE, reordered and split.** T-98 is Phase 0 (plugin-only, free). T-97 moves to Phase 2 (package minor + owner yes). The probe is Phase 1, session-level and streaming only, never called a rate. | C2, C4, bench X1-X2 |
| **P1** bridge fixes (reasoning, capabilities, structured use, config row) | **SURVIVE with three cuts.** Reasoning and capabilities are bridge-only; structured usage is the Phase 0 result (tool path), not the provider path; the config surface is the bundle row, not a user knob. | C1, C5, C9, engineer-v2 Q1 |
| **P2** package expansions (converter, model options, budget override, failure usage) | **SPLIT.** (a) converter deferred; (b) model options are already a core seam — bridge forward only; (c) budget override is Phase 2 and the prerequisite of T-97; (d) failure usage is bridge-only, package `lastRunAccounting` cut. | C1, C2, C4, bench X1/X4 |
| **P3** T-99 routing | **SUSPEND for v1.** Re-entry: one child-attributed pass, a provider result that carries child usage (a DSH change), a depth bound tested at depth 1, a head-to-head against a native `subagent` arm, and the delegate row re-added deliberately. | C5, C7, red-team F1, naive |
| **P4** validate then spend | **SURVIVE rewritten.** Gate 0 is the free offline suite. Gate 1 is the format probe plus a wiring smoke inside the shipped 1M ceiling. Gate 2 is a forced Task A with the parent unable to edit, contract/instruction/route parity across arms, and a native subagent arm. | bench Step Zero, red-team cross, naive |

**Answer to the brief's Q1–Q5.** Q1 (smallest complete v1): Phase 0 + Phase 1, bridge-only; the
package release is v1.1. Q2: fix = failure ledger, recursion, mislabelled steps, wall default,
limits echo, README/approval claim, config defaults; improve = instruction pack, reasoning
passthrough, honest bridge capabilities, trace replies, preset drift test, one-door preset;
expand = deployment ceiling option, converter after a corpus, ToolCallingAgent fallback, provider
usage channel (harness), T-99 after the gate; drop = global ceiling write, converter blind, provider
prose ledger, T-96 refreeze, T-99 now. Q3 (owner yes): reinstall and one GUI restart for Phase 0;
the probe/smoke spend for Phase 1; the package decision + publish + dep bump + ceiling + restart for
Phase 2; the Task A spend for Phase 3. Q4/Q5: Step Zero is the offline suite (cheap killer: a
failed-run test whose parent tool result still shows zero usage; a recursion test that starts two
children) then the probe and smoke; gates and kills in the plan.

## Seat positions (summarised, with dissents)

- **Red Team.** Fatals: no child-attributed success exists (the forced arm's 7/7 is the parent
  finishing after the child hit 1M); recursion is live (C7); the raw 2/7 failure indicts context,
  not proof of an instruction-pack cause (C8 narrows this); format is a cost tax, not the success
  cause. It killed the converter, the per-run budget API as a new public concept, structured
  provider usage, T-99, and the micro-task as a format gate. Its cross-examination added: Phase 0 is
  only release-free if it is truly plugin-only; `limitsCeiling` needs an amended decision; do not
  delete the provider door and then claim T-99 was tested; T-98 can pass its artifact test while the
  parent's tool result is still zero (the exposed test must assert the tool result, not just the
  file).
- **Engineer.** v1 over-planned the package and under-planned the bridge. Revised v2: v1 is 100%
  bridge-only (T-98 sum + measured wall + modelOutput; wall 600→900 s; deny list + ALS depth; fixed
  six-tool plane; reasoning via parent options; bridge-side capability bag; always-on pack; limits
  echo; action-step count; one-door preset), zero package release; v1.1 is the ceiling option plus
  a published minor. Dissents from the Red Team's full budget drop: without the additive option
  T-97 is impossible plugin-side.
- **Expert.** B14 approval is a doc claim the seam contradicts (C6) — test it, do not repeat it.
  The ceiling is not plugin-configurable and P2(c) is a prerequisite (C2). The preset copy is
  maintenance debt (C12). Invariants: accounting before spend; the ceiling is a safety invariant
  with explicit, artifact-reported overrides; no seam carries what its type does not; recursion is
  bounded where the child runs.
- **Benchmark Scientist.** This is a mechanism catalogue, not a measurement: no rate, no cost
  ranking, no attribution from n=1 arms. Report corrections X1-X8 (C4, C5, C9, fresh-only input
  semantics); the cheapest ladder is the offline suite, then ~28 live requests, then owner-gated
  runs; the micro-task is a reject-only wiring smoke, not a format ruler; every cost claim needs
  parent+child and the exact metric definition.
- **Naive User.** No adoption today: the one forced bridge pass redid the work and cost 1.70x
  Standard's billed tokens for zero quality delta; the native spawn child is async, ledgered,
  visible and continuable. Wants: one door, one narrow child plane, no new knobs, always-injected
  pack, auditable failure numbers, no GUI restart for a default. Would withdraw the objection on a
  child-only Task A pass at ≤1.2x the native spawn child's billed tokens and wall.

## Dissents recorded

1. **One door vs keep the apparatus.** Naive wants the provider path deleted; Red Team vetoes
   deleting the only apparatus that could test T-99. Ruling: preset delegate row removed, provider
   row mounted but unused, T-99 suspended with re-entry conditions. If the owner wants the provider
   row itself gone, that is a separate decision, not part of this plan.
2. **Micro-task power.** Bench designed Z as a reject-only micro-task; Red Team calls it vacuous for
   format. Ruling: Z is a wiring smoke for the fixed bridge, not a format gate; the format ruler is
   the session-level probe in Phase 1. No rate claim from either.
3. **Ceiling API shape.** Red Team would drop P2(c) as a new public API; Engineer holds that the
   option is the only honest prerequisite for T-97. Ruling: Phase 2, additive optional option,
   amended decision record, 10M hard cap, deployment-only, effective values echoed; owner can refuse
   and keep the 1M default, in which case T-99 remains suspended.
4. **Instruction pack as cause.** Red Team promoted it as the missing variable; the Lead's C8
   finding shows the hidden test asks for a contract no base document states, so the pack cannot be
   the proven explanation. Ruling: ship it (cheap, real context gain), label it a hypothesis, never
   cite it as the reason a Task A run passed or failed.
5. **Report metric wording.** The comparison report's "input" is fresh-only; the plan's accounting
   uses billed = Σinput + Σoutput and cache = Σtotal − Σinput − Σoutput. The numbers stand; the
   definition is corrected in the plan, not rewritten in the pinned report.

## What would change this ruling

- A child-attributed Task A pass on the Phase 0 bridge **without** the Phase 2 ceiling raise would
  prove the 1M ceiling is not binding for a fixed bridge; T-97 would drop to "already sufficient".
- A probe that finds zero DSML in 48 streaming turns would falsify the format tax as a top risk and
  make the converter permanently unnecessary.
- A provider result carrying child usage would open T-99's first re-entry condition; that is a
  harness change, not a plugin change.
- If a failed-run test shows the parent tool result can be made to carry the numbers without
  changing the tool's error semantics, T-98 stays a one-file change; if DSH forces a throw, the
  structured failure result needs a decision on the tool contract.

## Artifacts

- Brief and memos: `.dsh/nativebench/2026-12-10/council/` (8 files).
- Plan: `docs/plans/2026-12-10-bridge-package-v1-1-plan.md`.
- Comparison evidence: `docs/reports/2026-12-10-package-three-arm-comparison.md`;
  `.dsh/prodbench/2026-12-09/raw-uncapped/run-2026-12-10T04-53-00-089Z/`.
- Bridge sources: `E:/dsh-plugins/dsh-smolagents/src/bridge/{runner,tools,model}.ts`,
  `src/{tool,provider,host}.ts`, `cordis.patch.yml`.
- Package seams: `packages/core/src/session/budget.ts`, `packages/core/src/model.ts`,
  `packages/core/src/agent/agent-options.ts`, `packages/core/src/agent/multi-step-agent.ts`.
- Harness seams: `E:/deepseek-harness/packages/context/agent-instructions/src/index.ts`,
  `.../packages/subagent/subagent/src/types.ts`, `.../packages/core/tools/src/index.ts`.
