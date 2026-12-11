# Plan — bridge/package v1.1: truthful ledger, bounded child, deferred expansion

**Contract**

- **Role:** the executable plan the 2026-12-10 Mode C council produced for the owner's question
  after the three-rig comparison: what to fix, improve or expand in `dsh-smolagents` and
  `@smolagents-ts`, in what order, at what cost and on what evidence. The council record and its
  evidence table are `docs/reports/2026-12-10-bridge-package-council.md`.
- **Mutability:** live while `in_progress`. A phase's status and evidence are updated in place; a
  scope change is a dated note, never a silent rewrite.
- **Read when:** working T-97, T-98, T-99, T-101, T-102 or T-103, or asking why v1 is bridge-only.
- **Update when:** a phase lands, an owner gate is answered, or a premise stops matching the plugin
  tree, the package tree or the installed profile.

- **Status:** proposed 2026-12-10T12:50+03:00 — waiting for the owner's yes on Phase 0.
- **Owner:** lead.
- **Authorized by:** not yet; the plan is the council's recommendation. Phase 0 needs the owner's
  yes to rebuild and reinstall the local bundle and restart the GUI; Phase 1 needs a token-spend
  yes; Phase 2 needs a package-release and ceiling yes; Phase 3 needs a benchmark-spend yes.
- **Base revision:** package tree `846b5b7`; plugin tree `E:/dsh-plugins/dsh-smolagents`
  (bundle 0.1.0); installed profile `C:/Users/AhmadMhmoud/.dsh/profiles/web`; harness checkout
  `E:/deepseek-harness`.

Status values are defined in `docs/00-schema.md`, the vocabulary authority.

## Goal

A DeepSeek Harness session can hand one narrow, scripted investigation to a smolagents-ts CodeAgent
through `smolagents_run` and get back a result it can audit: child usage, wall, action-step count,
effective limits, the child's own artifacts, and the same numbers on a failed run — with the child
unable to recurse, running on a bounded tool plane and with the parent's instruction pack. Then, and
only then, one pre-registered forced Task A decides whether a package child can finish work the
parent does not redo; T-99 (routing ordinary `subagent` delegation through the package) stays
suspended until that evidence exists plus a provider usage channel.

## Why now

The 2026-12-10 comparison put three rigs on one task: raw package 3/7 fail at the shipped 1M
ceiling (0 edits), 2/7 fail even at 5M (wrong error contract); harness native 7/7; bridge 7/7 but
only because the parent finished after the child hit 1M. The one child-attributed question — can the
package child finish the task itself? — is unanswered, and every number needed to answer it is
currently destroyed on failure (header zeroed, no model reply retained, `steps` mislabelled, no
wall). The council's ruling: make the instrument truthful and the child safe **before** any spend or
package release; then buy evidence cheaply; only then decide the package ceiling and T-99.

## Decision baseline (from the council record)

1. **Accounting before spend.** No live run and no ceiling change before Phase 0's failure ledger is
   green and the numbers agree from three independent places (tool result, `run.json`, `trace.json`).
2. **The ceiling is a safety invariant.** No write to `RUN_LIMITS_CEILING`; any override is explicit,
   deployment-only, hard-capped, artifact-reported, default unchanged.
3. **No seam carries what its type does not.** The provider path cannot report child usage; T-99 is
   suspended until a harness change gives it a usage channel.
4. **Recursion is bounded where the child runs.** A hard deny list plus a depth bound in the plugin,
   tested, not a config comment.
5. **The format tax is a cost tax until a child-attributed run proves otherwise.** No converter
   before a reply corpus and a never-convert-echo rule.
6. **One visible door.** The preset ships `smolagents_run` only; the provider row stays mounted but
   unused, reserved for T-99's re-entry.
7. **The hidden test is stricter than its prompt.** The task prompt names the class but not the base
   class or `server`; every gate that uses it classifies undocumented-contract failures separately
   and never attributes them to the package (council C8).

## Non-goals

- **No harness source change in this plan.** The provider usage field and any card/event projection
  are a separate DSH decision; they are listed in Phase 4 only.
- **No T-99 routing in v1.** The `smolagents_delegate` preset row leaves the preset; the provider
  row stays mounted and unused.
- **No package release in Phase 0/1.** Everything that makes the child truthful and safe is plugin
  and bundle config only. The ceiling option is Phase 2 and needs a published minor.
- **No format converter, no ToolCallingAgent default, no Agent Teams/T-100, no wrap-harness-in-package.**
- **No benchmark rate claim from n=1 arms** and no pooling of the 1M and 5M arms.

## Phases

### Phase 0 — truthful ledger and bounded child (T-98 + T-102)

- **Status:** proposed; free, offline, no model call. Owner gate: rebuild + reinstall the bundle and
  restart the GUI (preset row edit needs the restart).
- **Deliverable:** plugin v1.0.1 in `E:/dsh-plugins/dsh-smolagents`, no `@smolagents-ts` release.
- **Files and changes:**
  - `src/bridge/runner.ts`
    - `RuntimeConfig`: add `reasoningEffort?: string`, `childTools?: readonly string[]`,
      `limitsCeiling?: { maxTotalTokens?: number; maxCostUsd?: number }` (the last one is read and
      echoed in Phase 0, enforced in Phase 2), and `instructions?: string` input.
    - failure path (currently `runner.ts:247-276`): **return** a failure result instead of throwing
      a string — `state: 'error'`, `output: null`, summed `tokenUsage` from `memory.steps[].tokenUsage`,
      measured `timing {startedAt, endedAt, wallMs}`, `error`, `route`, `steps` (action only),
      `childToolCalls`, `artifactsDir`, `artifactFiles`, `diagnostics`, `limits`, `instructions`.
    - success path: add `cachedInputTokens`/`cacheWriteInputTokens` when the package result carries
      them; pass through the measured wall; keep every existing field.
    - wall default `600000 → 900000` (`runner.ts:180`); still an override.
    - effective limits: import `RUN_LIMITS_CEILING` from `@smolagents-ts/core` (exported today) and
      compute `{ maxSteps, maxTotalTokens: {requested, effective, clamped}, maxOutputTokens,
maxWallMs, maxCostUsd }`; never write the constant.
    - instructions: compose `DEFAULT_INSTRUCTIONS` first, then the parent pack, with a blank line;
      record `{ defaultChars, packChars, sha256, capped, sources }` in `run.json`; never replace the
      format line.
    - `stepSummary` (`runner.ts:79-105`): add `modelOutput` (first 4000 chars of the step's model
      reply when present) and `kind === 'action'` count; keep the rest of the shape.
    - `writeArtifacts` (`runner.ts:107-168`): add `limits`, `instructions`, `childPlane` and
      `agentKind` to `run.json`; write `modelOutputs[]` into `trace.json`; keep every existing key.
    - depth bound: module-scoped AsyncLocalStorage counter around `runBridge`; `maxChildDepth = 1`;
      a nested attempt is refused before the child is constructed. If the ALS value does not survive
      the QuickJS guest host-call await, thread the depth through `RuntimeConfig` and the tool call
      (`callId` prefix already identifies the parent call).
  - `src/bridge/tools.ts`
    - hard deny list, independent of config: `smolagents_run`, `smolagents_delegate`, `subagent`,
      `subagent_fork`, `spawn_teammate`, `workflow`, `ralph`, `team_task_*`.
    - `childTools` include list (row-level, not a model knob): when set, only those names are
      bridged; the deny list still applies. Diagnostics for a requested name that is absent.
    - keep `ctx.tools.execute` with the parent agent and the run signal (approval gate follows —
      C6; test it, do not document against it).
  - `src/bridge/model.ts`
    - `HarnessModelOptions.reasoningEffort?: string`; set `request.reasoningEffort` only when defined.
    - `capabilities` from the child kind: `{ streaming: true, toolCalls: false, images: false,
audio: false }` for a CodeAgent (it advertises no tool schemas, `multi-step-agent.ts:666-668`),
      `true` for a ToolCallingAgent child.
  - `src/bridge/instructions.ts` (new)
    - `collectInstructionPack(agent): { text, sources, capped }` — walk `exec.agent.session` surface
      nodes and `eventAt(seq)`, keep `user/message` events with `data.source.kind ===
'agent-instructions'` in order, join, cap at 65536 bytes; any failure returns empty pack plus
      a diagnostic and never fails the run.
  - `src/tool.ts`
    - `OUTPUT_SCHEMA` additive only: `error?: string`, `wallMs?: integer`,
      `tokens.cachedInput?`, `tokens.cacheWriteInput?`, `limits?: object`, `memorySteps?: integer`;
      `steps` becomes the **action-step** count (`tool.ts:26`).
    - execute: collect the pack before `runBridge`, pass `instructions`; return the failure object
      (state `error`) instead of throwing after a child failure; infrastructure errors still throw.
    - description: state the child inherits the parent instruction pack, the delegation doors are
      excluded, the six-tool row plane and the effective limits; the renderer shows wall, limits,
      `clamped` and `error`.
  - `src/provider.ts`: map a child failure to `stopReason: 'error'` with a trimmed diagnostic; do not
    invent usage (C5). Row stays mounted, no preset tool points at it.
  - `src/host.ts`: correct the comment that says the row ships disabled (the patch mounts it).
  - `cordis.patch.yml`
    - `smolagents-run-host`: `maxSteps: 60`, `executionTimeoutMs: 180000`, `maxWallMs: 900000`,
      `childTools: [read, write, edit, pwsh, glob, grep]`.
    - `smolagents-provider`: keep `config: {}`; add the "reserved for T-99, no tool mounts it" comment.
    - preset: remove the `tool-smolagents-delegate` row (`cordis.patch.yml:132-139`); rewrite the
      persona (`:41-49`) to "`smolagents_run` is an opt-in narrow-delegation tool; do ordinary work
      yourself"; update the preset description.
  - `README.md`: fix the host-row status (`:18`), the recursion claim (`:40-47`), the approval claim
    (test result decides the wording), the config example (real row ids, `maxWallMs`, defaults,
    effective limits), the artifact fields, and the test description.
- **Tests** (all offline, scripted model / fake ctx; `test/*.test.mjs`, run with `npm test`):
  - **A1 failure ledger:** model throws after two used steps → parent tool result `state: 'error'`,
    `tokens.total > 0` and equals Σ`trace.steps[].tokenUsage`; `wallMs > 0`; `run.json` shows the
    same; no zero header anywhere.
  - **A2 recursion/plane:** a fake plane with the captured 96 names → bridged names exclude every
    delegation door and equal the six-tool list when configured; a nested `runBridge` attempt is
    refused at depth 1 with zero nested model calls.
  - **A3 reasoning:** fake `ctx.llm.stream` records the request; `config.reasoningEffort='max'` →
    request carries `reasoningEffort: 'max'`; unset → the field is absent.
  - **A4 capabilities:** CodeAgent child bag has `toolCalls: false`; a ToolCallingAgent child has
    `true`.
  - **A5 instruction pack:** fabricated session events → system prompt starts with the format line
    exactly once and appends the pack; 70KB input is capped with `capped: true`; a session read
    failure produces a diagnostic, not a failed run; provenance recorded.
  - **A6 limits echo:** requested `maxTotalTokens: 3_000_000` without a package change → result and
    `run.json` report effective 1,000,000 and `clamped: true`; never silent.
  - **A7 trace completeness:** a scripted parse-error reply is retained in `trace.json.modelOutputs`;
    a failed run writes it too.
  - **A8 step count:** a memory with task/system/planning/final/action steps reports `steps` as the
    action count and `memorySteps` separately.
  - **A9 approval:** stub tools service with an `ask` policy returning `rejected` → the child receives
    an error observation; the call does not execute. This decides C6 and the README line.
  - **A10 preset drift:** the bundle preset id set differs from
    `E:/deepseek-harness/packages/bundle/web-app/presets/standard.patch.yml` only by the
    documented rows; fail on unexplained drift.
- **Acceptance:** `cd E:/dsh-plugins/dsh-smolagents && npm test` exits 0 with every test above; the
  installed copy is refreshed by the owner and the preset appears after the restart; the first
  manual smoke (one small `smolagents_run`) returns nonzero tokens/wall and the six-tool plane.
- **Owner gate:** yes — rebuild + reinstall the bundle + one GUI restart. No package publish.
- **Rollback:** restore the previous bundle copy in the profile (the pre-install bundle is a
  byte-identical copy; keep a timestamped backup of `dist`, `cordis.patch.yml` and the profile
  `package.json`) and restart.

### Phase 1 — cheap evidence before any package change (T-101 probe + T-103)

- **Status:** proposed; owner-gated token spend (small: ~30 route requests plus two short runs).
- **Deliverable:** evidence, not code: a session-level format probe, a reasoning-echo field test and
  a wiring smoke for the fixed bridge; a pre-registration appended to this plan before the first
  call.
- **Pre-registration (write before running):**
  - **Format probe:** `test/format-probe.mjs` (new) reusing the child's real system prompt and
    six-tool plane with fake tools; 6 independent sessions × 8 turns, streaming; metric = sessions
    with ≥1 native-markup reply and turns with markup; no rate claim beyond what the session count
    bounds; decision rule: a markup-bearing reply must become a repair observation, never a parse
    error, before a converter is considered.
  - **Reasoning field test:** two requests with and without `reasoningEffort: 'max'`; metric = HTTP
    200 and the request echo; quality is not evaluated.
  - **Wiring smoke (bench's micro-task Z, demoted):** at `bd26cb4` in a clean worktree, repair one
    injected line-level type error until `pnpm vitest run --project models` exits 0; arms = bridge
    child (fixed Phase 0 build, six tools, pack, 1M) and DSH Standard; n=2/arm, alternating order,
    same day/route/worktree; reject-only. It is a smoke, **not** a format ruler: a 1-line task
    cannot produce the streak tax, and n=2 has no power.
- **Decision table (pre-registered):** child dies on the 1M ceiling or on the wall in either Z run →
  stop and fix the mode (tool-calling fallback first) before Phase 2; child fails while Standard
  passes → the tax is real on this bridge, classify (format vs tool plane vs context) and do not
  release the ceiling as the fix; both arms die → rescale once, a second failure is an environment
  stop, not an agent verdict; child succeeds with usage matching the artifact → Phase 2 is allowed.
- **Gate G1:** probe raw replies captured (corpus for any future converter) + Z smoke passes/rejects
  as above. **No Phase 2 spend and no T-97 change before G1.**
- **Owner gate:** yes — the ~30 probe requests and up to 4 short runs; capped by the token ceiling.
- **Evidence:** pre-registration in this plan, probe JSON and run roots under
  `.dsh/prodbench/2026-12-10/phase1/`.

### Phase 2 — the deployment ceiling, a package minor release (T-97)

- **Status:** owner approved 2026-12-10T15:20; revised by the council ruling
  (`docs/reports/2026-12-10-phase2-ceiling-council.md`) and decision 0050. Where the bullets below
  name a 10M hard cap, two honoured fields or a 3M row, the revision after this section wins.
  Implementation is complete and green (core typecheck, build and 72 files / 839 tests; plugin
  `npm test` 23/23); the release, reinstall and live acceptance remain.
- **Decision record (to be accepted first, numbered at writing time; nearest owner:
  `docs/09-decisions/0027-a-run-that-runs-out-of-room-throws.md` owns run endings, not ceilings):**
  "A deployment may override the run-limits ceiling explicitly." Contents: the option is
  deployment-only; undefined is byte-identical; `maxTotalTokens`/`maxCostUsd` only; a 10M absolute
  hard cap; effective values are reported in the artifact and the tool result; no caller can loosen
  a tighter request; no global rewrite.
- **Package changes (`packages/core/`):**
  - `src/session/budget.ts`: `resolveBudget(limits = {}, seed = {}, ceiling: RunLimits = RUN_LIMITS_CEILING)`;
    `clamp`/`clampCost` take the resolved ceiling; add `RUN_LIMITS_HARD_CEILING = 10_000_000` (or the
    chosen bound) and clamp the ceiling itself; keep the existing exported constant untouched.
  - `src/agent/agent-options.ts:117-122`: add `limitsCeiling?: RunLimits` (documented deployment
    option; `maxTotalTokens`/`maxCostUsd` honoured, other fields ignored).
  - `src/agent/multi-step-agent.ts:819` (the single `resolveBudget(this.limits)` call site): pass the
    stored ceiling; store it from the constructor options.
  - `packages/core/test/public-surface.test.ts` pin: add the two exports; `budget.test.ts`: third
    argument wins over the constant, a tighter request still wins, two concurrent agents with
    different ceilings do not see each other, an undefined ceiling is identical to today.
- **Plugin changes:** `RuntimeConfig.limitsCeiling` is passed to `new CodeAgent`; the row sets
  `limitsCeiling: { maxTotalTokens: 3000000 }`, `maxWallMs: 900000`, `maxSteps: 60`; the effective
  values (requested, ceiling, clamped) are echoed in the tool result and `run.json`.
- **Release mechanics:** changeset minor (`0.2.x → 0.3.0`), `pnpm -r --filter "./packages/*" run build`,
  the core/model test suites, publish, bump the plugin's `@smolagents-ts/core` and
  `exec-quickjs` ranges (a 0.x minor is outside `^0.2.0`), `npm install` in the plugin, rebuild,
  reinstall the bundle, restart the GUI. Record the installed core version and SHA in the run
  artifact and the report.
- **Acceptance:** one forced micro-run at the row ceiling finishes without `limitTotalTokens` and
  its `run.json.limits.effective` equals the row value; a request above 1M but below the ceiling is
  honoured; a request above 10M is refused/clamped with a visible reason; no source write to the
  exported constant exists in the diff.
- **Owner gate:** yes — decision record + release + reinstall + restart + the ceiling value.
- **If the owner refuses the package change:** T-97 stays open, the ceiling stays 1M, T-99 stays
  suspended, and Phase 3 can still run as a 1M gate with the understanding that a cap stop is a
  limit result, not a delegation verdict.

### Phase 2 revision — the council ruling (2026-12-10T15:45+03:00)

The owner's constraint — no hardcode unless the process must, maximum configuration — changed the
design. The executable ruling is `docs/reports/2026-12-10-phase2-ceiling-council.md`; the accepted
record is `docs/09-decisions/0050-a-deployment-sets-the-run-limits-ceiling.md`.

- **Package 0.3.0:** `resolveLimitsCeiling(overrides?): Required<RunLimits>` (field-wise over
  `RUN_LIMITS_CEILING`, validated, `RangeError` naming the field); third `ceiling` argument on
  `resolveBudget` and `createBudgetHandle`; `AgentOptions.limitsCeiling?: RunLimits` (all four
  fields); a supplied handle is wrapped run-locally as `min(handle.max, ceiling)` with shared
  counters and unmutated maxima; no `RUN_LIMITS_HARD_CEILING`; `RUN_LIMITS_CEILING` unchanged as the
  default; `priceTable` untouched (T-105 forwards it in the plugin).
- **Plugin 1.1.0:** enforce `RuntimeConfig.limitsCeiling`, delete the local constant clamp, echo the
  resolved budget per field plus `costPricing` in the tool result and `run.json`; row
  `maxSteps: 120`, `limitsCeiling: { maxTotalTokens: 4_000_000, maxTurns: 150, maxCostUsd: 100 }`,
  wall 900000 kept; no per-call limits field; no refusal on an unpriced route (warn + echo unknown).
- **Step Zero:** offline scripted model, ceiling 30, request 60, stops at 30 and echoes it; the
  decision table is in the report. Live acceptance: one child run echoes 4M/150/120 without a
  `limitTotalTokens` stop; installed core version + SHA recorded.
- **Follow-up:** T-105 forwards a deployment price table so `maxCostUsd` becomes real.

### Phase 2 implementation outcome (2026-12-10T16:05+03:00)

- **Core:** `resolveLimitsCeiling` plus the third ceiling argument on `resolveBudget` and
  `createBudgetHandle`; `AgentOptions.limitsCeiling`; a supplied handle is wrapped run-locally in
  `MultiStepAgent.runBudget` (minima for maxima, accessors for counters, the handle is never
  mutated). `pnpm --filter @smolagents-ts/core typecheck`, `build` and `vitest run --project core`
  are green (72 files / 839 tests); `RUN_LIMITS_CEILING` is unchanged and no source writes it.
- **Plugin:** `effectiveLimits` resolves the deployment ceiling before the child is built and the
  child receives the same ceiling as `AgentOptions.limitsCeiling`; the echo carries every request,
  the applied `limitsCeiling` and `costPricing`; the row is `maxSteps: 120` with
  `limitsCeiling: {maxTotalTokens: 4_000_000, maxTurns: 150, maxCostUsd: 100}`; A13-A15 were added;
  `npm test` 23/23. A request above the ceiling is clamped, an invalid ceiling is a `RangeError`
  before the first model call.
- **Cost:** the `opencode-go` route is not in the shipped price table, so the echo reports
  `costPricing: unknown` and `maxCostUsd` cannot bind; T-105 forwards a deployment price table.
- **Released:** 0.3.0 published 2026-12-10T16:25+03:00 from `7b980de` (all thirteen names; tags pushed);
  the plugin is 1.1.0 on the published `@smolagents-ts/core@0.3.0` and the profile copy was reinstalled.
- **Remaining:** the owner restart and the live acceptance (one child run echoes 4M/150/120 without
  `limitTotalTokens`).

### Phase 3 — child-attributed forced Task A gate (T-99 decision input)

- **Status:** proposed; blocked by Phase 2 (or an explicit owner choice to test at 1M) and owner
  benchmark spend; pre-registered before the first run.
- **Pre-registration (write first):**
  - **Task:** Task A at `bd26cb4` in a clean worktree, same prompt for every arm, **plus a contract
    note** restating the API the hidden test asserts (class name, `MCPToolError` base,
    `(message, toolName, server, value)`, `.server`/`.value`/`.toolName`, message shape). This
    removes the C8 inference trap; the plan records that the original prompt was under-specified and
    that results are not comparable to the 2026-12-09/10 arms without this note.
  - **Arms:** (1) bridge child through `smolagents_run` on the Phase 0 build with the six-tool
    plane, the parent's pack and the Phase 2 ceiling; (2) DSH Standard on the same worktree; (3) a
    native `subagent` arm with the same task, pack and worktree; (4) optional raw-package-with-pack
    arm using the existing harness-free runner plus the pack, if the token budget allows. n=1 per arm
    as a gate, one retry max.
  - **Child attribution:** the parent session's tool policy in the gate is read-only plus
    `smolagents_run` (no `edit`/`write`/`pwsh`); after the child returns, the parent may read but
    cannot change the worktree. The hidden test runs on the child's diff only.
  - **Accounting:** billed = Σinput + Σoutput (fresh input only per the package), cache =
    Σtotal − Σinput − Σoutput; the tool result, `run.json` and an independent sum from
    `trace.json` must agree (0 tolerance); wall is parent-observed; parent and child are separate
    lines, never pooled.
  - **Metrics:** hidden-test pass; child `state === 'success'`; action steps; AGENT_PARSING turns
    (classified); no `limitTotalTokens`/`maxWallMs` stop; billed/wall versus Standard and versus
    the native subagent arm; the child's diff stat.
- **Gate G2:** pass only if the child's own diff passes the hidden test, the child completed, there
  is no cap/wall stop, and the three ledgers agree. A parent rescue (child failed, parent would have
  edited) is a fail by construction; a contract failure is classified separately per C8.
- **Decision:** pass → T-99's first re-entry condition is met (still needs the provider usage channel
  and a deliberate delegate-row re-add); fail → T-99 stays suspended, T-96 stays frozen, and the
  report/plan record the child-attributed failure with its class; no ceiling or converter change is
  made on the strength of one gate.
- **Owner gate:** yes — the benchmark spend (estimate before running: 2–4 concentrated runs plus one
  retry; report the estimate first).
- **Evidence:** pre-registration, run roots under `.dsh/prodbench/2026-12-10/phase3/`, grades, and a
  short report; update T-96 only after G2.

### Phase 4 — later, separate decisions

- **T-99 re-entry:** re-add the `tool-smolagents-delegate` row only after G2, a provider usage
  channel (DSH change), a depth-bound test at depth 1 and a native-subagent head-to-head; open the
  decision record then.
- **Provider usage channel (DSH):** `SubagentResult` has no usage slot; a harness change (usage +
  maybe one event/projection) would serve every external provider. Out of this plan.
- **Format converter:** only after the Phase 1 corpus (13 captured positives + 6 negatives:
  truncated markup, unknown tool, no args, two blocks, fence+markup, echoed markup) passes with
  `synthetic_tool_call` tagging, a never-convert-echo rule and no mutating-tool auto-execution;
  package default off; owner semver.
- **ToolCallingAgent default:** only if Phase 1/3 shows parse streaks; it is a row-internal switch
  today and becomes a documented mode if promoted.
- **Instruction-pack A/B:** once Phase 0 ships it, one small arm with/without the pack to test the
  hypothesis (not to change the ledger).
- **Preset drift CI:** the Phase 0 test comparing the copied preset to the standard preset; extend
  it to every harness preset the bundle copies.
- **T-96 (delegated-arm rerun) and T-100 (Agent Teams):** unchanged; T-96 stays frozen until G2.

### Phase 5 — native, configurable condensation (T-106/T-107)

- **Status:** T-106 was delivered on 2026-12-10 and released in 0.4.0 (`1108ed6`). T-107 is
  delivered in plugin 1.2.0: the child receives the serializable policy, the tool result and
  `run.json` carry the echo, and the live off/on comparison has run. The comparison found no
  saving for the tested policy and a clear regression when the threshold sat below the instruction
  pack, so the shipped default stays off. There is no remaining Phase 5 code task; a different
  policy needs a new, explicitly gated experiment. Reports:
  `docs/reports/2026-12-10-condensation-comparison-council.md`,
  `docs/reports/2026-12-10-condensation-0.4.0.md`,
  `docs/reports/2026-12-11-condensation-bridge-ab.md`; Maestro ruling:
  `.dsh/nativebench/2026-12-10/condensation-council/07-verdict.md`; seat memos `01`–`06` there.
- **Council answer:** native `condensation` is not the same result as either repository. It is the
  same design class as `dsh-autocompact` and the OpenHands condenser (engine-owned, non-destructive
  projection), safer than both on the stored run, and weaker on knowledge retention and cost
  governance. `auto-compact` is host-owned and not portable; only its measurement discipline is
  transferable. Step Zero (offline, simulated) shows the payload cut is real but the default loses a
  needed fact (E2), model-summarizer spend is invisible (E3), and a naive gate compacts below the
  cache-aware break-even (E4); no vendor or provider number is adopted.
- **Design principles (0.4.0, additive; 0.3.0 and plugin 1.1.0 immutable):** keep the seam and the
  projection; account the summarizer before any model summary ships; every threshold configured with
  documented, overridable defaults (off by default, explicit trigger to enable); unknown price is
  never zero; core stays isomorphic (archive is an injected store seam, filesystem and recall in the
  plugin); no model-visible knob.
- **Accounting contract:** a summary returns `{text, usage}`; usage enters `context.usage` exactly
  once, is spent against `RunBudget` before the next call, rides on `CondensationStep.usage`,
  appears in `RunResult.condensations {count, usage, usageUnknown, cost?, costBasis}`, in
  `memory.condensed` (`stepIndex`, before/after estimate, `summaryTokens`, `usage`), and in the
  bridge `run.json` on success and failure. A skip emits `memory.condensationSkipped` with its
  reason.
- **Policy shape:** absolute limits first-class; optional `softRatio`/`hardRatio` resolved over
  `ModelCapabilities.contextWindow` when declared, else explicit `trigger.windowTokens` (a ratio
  without either is a construction error); `retain {keepRecentSteps, tailTokens}` over whole steps
  only in 0.4.0; token payoff gate by default (`saved input >= ratio × summary cost`) with a cost
  gate only when the route is priced, plus `maxCompactionsPerRun`, `minStepsBetween`,
  `minRemainingSteps`; summary deterministic by default, built-in model summarizer opt-in with a
  fixed checkpoint template, bounded output and counted usage; bounded structured checkpoint as the
  hard-failure fallback; validation rejects NaN, zero, negative and `soft > hard` at construction.
- **Delivered (T-106, 2026-12-10):** the additive 0.4.0 policy, its accounting, guards, archive seam,
  events and result field; `packages/core/test/condensation-policy.test.ts` (27 tests) and the
  legacy 0.3.0 suite are green; Step Zero v2 (`bench/step-zero-v2.test.ts`, V1–V6, offline
  simulated) proves the accounting equality, the payoff refusal, ratio resolution, tail retention
  and unknown-spend rule. No provider call or release happened.
- **Delivered (T-107, 2026-12-11):** the plugin row accepts `condensation`, the runner forwards
  it and a hard-failure path still keeps the evidence, the tool result and `run.json` carry the
  policy and every compaction/skip, and A17–A20 pin the wiring offline. The child-attributed A/B
  used one six-file reading task: with the policy off it processed 125,079 tokens in 7 action
  steps; with a 5,000/10,000 policy it processed 330,621 in 24 steps and compacted at every hard
  boundary, while both answers stayed correct. The limits were below the instruction-pack baseline,
  which is why the trigger never softened; the report records the numbers and the caveats rather
  than a rate. n=1, so this closes the wiring and the measurement, not the question of a good
  deployment threshold.
- **Deferred to 0.5.0:** tool-result splitting/pruning (tool-pair risk) and rolling/hierarchical
  summaries; the filesystem archive and recall tool are plugin/consumer work after the 0.4.0 seam.
- **Non-goal:** changing the harness session's own context policy; that is `dsh-autocompact`'s
  surface and a separate decision.

## Task map

| task        | phase                                                               | owner gate                       | close when                                                                                                                                         |
| ----------- | ------------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| T-98        | Phase 0                                                             | none                             | the failure ledger test and the tool-result test are green; no zero header on a failed run                                                         |
| T-102 (new) | Phase 0                                                             | reinstall + restart              | the plane/deny-list, depth, pack, limits echo, capabilities, step count, approval and preset tests are green; README corrected                     |
| T-101       | Phase 0 (reasoning/forward) + Phase 1 (probe) + Phase 4 (converter) | Phase 1 spend                    | reasoning echo test green, probe pre-registered and run, corpus captured; converter is a Phase 4 decision                                          |
| T-103 (new) | Phase 1                                                             | probe/smoke spend                | probe and Z smoke results recorded; G1 decision written                                                                                            |
| T-97        | Phase 2                                                             | publish + reinstall + restart    | a live child run echoes 4M/150/120 without a `limitTotalTokens` stop; installed core version + SHA recorded                                        |
| T-105       | Phase 2 follow-up                                                   | owner release                    | a deployment price table reaches the child, so `maxCostUsd` can stop a priced route                                                                |
| T-106       | Phase 5                                                             | done 2026-12-10 (owner approved) | the council design is implemented offline; every threshold configurable; payoff gate and summarizer-usage accounting tested; Step Zero v2 recorded |
| T-107       | Phase 5                                                             | after 0.4.0 release + yes        | the bridge child condenses on the configured thresholds, echoes the applied policy, and reports the summarizer's own usage                         |
| T-99        | Phase 3 input                                                       | benchmark spend                  | child-attributed G2 result recorded; routing decision separately gated                                                                             |
| T-96        | after G2                                                            | owner                            | frozen until G2 passes                                                                                                                             |

## Metrics and accounting (pinned for every phase)

- **billed** = Σ`inputTokens` + Σ`outputTokens` (the package's `inputTokens` is fresh input only).
- **processed** = Σ`totalTokens`.
- **cache** = `processed − billed`; report it separately, never add it to billed.
- **wall** = parent-observed start→end; per-step timing is null by design and is not a metric.
- **steps** = action steps only; memory steps are reported separately when needed.
- **No rate, no median, no dollar figure from n=1**; a gate result is stated as pass/fail with its
  classes, not as a cost ranking.

## Risks and kill criteria

- **K1 — lying ledger.** Any disagreement >1% between the tool result, `run.json` and an
  independent trace sum → stop, fix the instrument, re-derive; no number from that phase is published.
- **K2 — recursion not bounded.** The ALS test fails across the QuickJS guest await and the threaded
  counter cannot be made deterministic → no live run; the plan stops at Phase 0.
- **K3 — parent rescue or cap stop in G2.** T-99 stays suspended; T-96 stays frozen; the child
  failure is recorded by class; no retry beyond one.
- **K4 — parse streak.** Three consecutive gate runs with AGENT_PARSING turns → tool-calling becomes
  the primary mode candidate, not the converter.
- **K5 — release trap.** The installed core version is not recorded in the artifact → the Phase 2
  result is void; reinstall with the version recorded.
- **K6 — scope creep.** Any change outside the phase's file list needs a dated plan note and, if it
  touches the package, an owner yes; a silent extra file is a defect.

## Open owner decisions

1. **Phase 0 now?** Rebuild/reinstall the local bundle and restart the GUI (one restart; the preset
   row edit needs it). Nothing is published and nothing is spent.
2. **Phase 1 spend?** ~30 probe requests plus up to four short runs, capped, pre-registered.
3. **Phase 2 package?** Accept the ceiling decision record, a 0.3.0 release, a plugin dependency
   bump, the 4M/150/120 row value and one restart. Approved 2026-12-10T15:20; the release steps remain.
4. **Phase 3 spend?** The pre-registered forced Task A after Phases 0–2; the estimate is reported
   before the first call.
5. **One door?** Confirm the preset ships `smolagents_run` only (delegate row absent, provider row
   mounted but unused). If the owner wants the provider row removed too, that is a separate
   decision.

## Verification commands (copy-paste)

```sh
# Phase 0, offline
cd E:/dsh-plugins/dsh-smolagents && npm test

# Phase 0 installed-copy check (hash equality after the owner reinstall)
# compare SHA256 of dist/*.js and cordis.patch.yml with the profile copy

# Phase 1 probe (new script; owner-gated token spend)
node test/format-probe.mjs --sessions 6 --turns 8 --stream

# Phase 2 package tests
cd E:/python_projects/smolagents_ts
pnpm vitest run --project core
pnpm --filter @smolagents-ts/core run typecheck

# Phase 3 grading (same command the comparison used)
# copy the hidden test into <worktree>/packages/mcp/test/, run the mcp project, remove it
```

## References

- Council record: `docs/reports/2026-12-10-bridge-package-council.md`.
- Comparison: `docs/reports/2026-12-10-package-three-arm-comparison.md`.
- Existing plan style and the T-89 close-out: `docs/plans/2026-12-05-dsh-smolagents-integration-plan.md`.
- Decisions: `docs/09-decisions/0027-a-run-that-runs-out-of-room-throws.md`,
  `0048-the-harness-integration-is-a-delegation-backend-and-a-preset.md`.
- Plugin: `E:/dsh-plugins/dsh-smolagents`; installed profile:
  `C:/Users/AhmadMhmoud/.dsh/profiles/web`.

## Phase 1 pre-registration (written 2026-12-10T13:55+03:00, before the first probe request)

- **Owner gate:** satisfied by the direct "continue" after the Phase 0 smoke.
- **Spend cap:** 48 streaming turns (6 independent sessions x 8 turns) + 2 reasoning-echo
  requests; one route (`opencode-go/deepseek-v4.1-flash`); no retry after 3 consecutive transport
  errors - that is an environment stop, not a format result.
- **Format probe** (`E:/dsh-plugins/dsh-smolagents/test/format-probe.mjs`): each session builds the
  real child system prompt (CodeAgent template + `DEFAULT_INSTRUCTIONS` + the six fake-tool
  descriptions), then 8 streaming turns. A reply with no fenced block is answered with the repair
  observation the loop would give ("Error: No code block found..."); a fenced reply is answered
  "Observation: ok". Metric: sessions with >=1 native-markup reply (DSML / `<|tool` token),
  turns with markup, and replies containing a fence. Raw replies are the corpus for any converter;
  the session count bounds every rate claim (n=6).
- **Decision rule (fixed before data):** a markup-bearing reply must become a repair observation,
  never a parse error, before a converter is considered; if >=1 session shows markup, Phase 4's
  converter threshold (13+6 corpus) is checked against this corpus and the probe is repeated at
  that corpus size before any converter code lands.
- **Reasoning echo:** two non-streaming requests through the same route, one with
  `extraBody: { reasoning_effort: "max" }`, one without. Metric: HTTP 200 and no transport error;
  quality is not evaluated. This only verifies the route accepts the field, not that the bridge's
  DSH-level forwarding changes the request body.
- **Wiring smoke (Z, demoted):** unchanged from the plan: one-line type repair at `bd26cb4` in a
  clean worktree, arms = fixed bridge child (six tools, pack, 1M) and DSH Standard, n=2/arm,
  alternating order, reject-only; it is a wiring check, not a format ruler.
- **Evidence location:** `.dsh/prodbench/2026-12-10/phase1/{probe.json,probe-raw.jsonl,echo.json}`.

### Phase 1 outcome (2026-12-10T14:50+03:00, after the first Z run)

- Probe: 6 sessions x 8 turns, 48/48 fenced, 0/48 native markup, 125,558 processed, echo 200 with
  and without `reasoning_effort`; see the probe report.
- Z wiring smoke: **first run rejected** (0/69 child tool calls; PTC collapse). The fix forwards the
  enclosing `exec.token` as the nested-dispatch `parent`; after the owner's 15:00 restart the same Z
  task, worktree and defect were rerun unchanged: **pass** (10 action steps, 8/8 calls, 94 s,
  17,367 billed / 130,391 processed, defect repaired, suite 20/157 green).
- **G1 passed** on 2026-12-10T15:06. Phase 2 is allowed, pending the owner's release yes. The
  Standard arm was not staged (no headless provider adapter); no comparative tax claim is made.
