# Council: fair sub-agent accounting, and routing sub-agents through smolagents-ts

**Date:** 2026-12-09T21:45+03:00 · **Mode:** C — merged (Qiyas + Closed Council) ·
**Language:** English · **Owner request:** (1) count the sub-agent's tokens, steps and
time so the comparison is fair; (2) find how the sub-agent can also use the package.
**Status:** advice, not a decision; no package/plugin/harness code changed by this
council. Evidence is the pilot run and the DSH/plugin source at the revisions named.

## Step 0 — Frame and ground

**Goal.** A fair per-solved-task comparison that includes delegated work, and a
routing design that makes sub-agents run on smolagents-ts where that is honest and
cheap. Done means: a metric both arms are measured by, one falsification test, and a
routing plan that survives the objections below.

**Hard constraints.** No dollar price table in the repo (only labelled proxies); the
GUI runs the *installed* bundle (a restart is needed to change it); the package's
hard run ceiling clamps callers; Agent Teams requires continuable children; every
claim below is measured or labelled as an assumption.

**Grounded facts** (paths are the ground; unknown items are test items, not facts):

| # | fact | source |
| --- | --- | --- |
| F1 | `@deepseek-ai/dsh-tool-subagent` takes `provider: string`; a row can name any registered `SubagentProvider`; `maxDepth: 'provider-managed'` is required when the provider lacks `depthLimit`. | `packages/subagent/tool-subagent/src/index.ts:49-99` |
| F2 | The plugin registers provider **`smolagents`**: capabilities `agentOptions/agentPreset/outputSchema/depthLimit = false`, `inheritsParentContext = false`, `start()` only, no `prepareContinuable`. | `E:\dsh-plugins\dsh-smolagents\src\provider.ts:52-98` |
| F3 | Installed bundle already mounts three rows in the Smolagents preset: `subagent` → `spawn`, `subagent_fork` → `fork`, `smolagents_delegate` → `smolagents` (one-shot). | installed `cordis.patch.yml:118-145` |
| F4 | The forced pilot child ran through `smolagents_run`; the **delegate tool path was never exercised in the GUI**, and `test/bridge.test.mjs` covers the runner, not the provider. | pilot session `fd461983…`; plugin test tree |
| F5 | A package child's tool plane is the parent's tools minus `excludeNames` plus `smolagents_run`; a child can therefore call `subagent`/`smolagents_delegate`/`workflow` when present. | `src/bridge/tools.ts:38-45, 70-92` |
| F6 | On failure the runner writes `tokenUsage: 0,0,0`, `timing: null` into `run.json` and throws an error with no usage; the real usage exists only in `trace.json` step entries (44,751 in + 14,315 out; 959,930 total counted, i.e. 900,864 cache). | artifact `4c1cda31…/run.json` vs `trace.json`; `runner.ts:247-276` |
| F7 | Fair totals now: forced arm = 195,853 billed / 3,863,565 processed / 36+27 model turns / 57+31 tool calls / 919.6 s, child 209.7 s (22.8%) inside it; other arms have zero children (verified tool counts). | pilot report + transcript decode |
| F8 | Autonomous delegation with persona **and** `smolagents_run` schema in the system message was 0/1 on task A. | session `fd0dbb93…` |
| F9 | Agent Teams creates *continuable* children (`freshProvider` default `spawn`); the continuation manager owns the child session after `prepareContinuable` (which only supplies a seed). A one-shot provider cannot become a teammate runtime through that seam. | `packages/experimental/tool-agent-team/src/index.ts:19-30`; `packages/subagent/subagent/src/types.ts:191-225` |
| F10 | The package ceiling `RUN_LIMITS_CEILING.maxTotalTokens = 1_000_000` counts **cache-inclusive processed** tokens, not billed tokens. The forced child died at 959,930 processed after 27 action turns, having written real edits. | `packages/core/src/session/budget.ts:26`; child trace |

**Assumptions (labelled, not facts).** Cache reads cost 1/10 of fresh input in the
proxy; a successful child for task A would need roughly 1.5–2.2M processed tokens
(1.6–2.3× the failed child); the next benchmark's parent-token budget is an estimate.

## Step 1 — Seated roles

**Core roles.** Expert (composite agent-runtime economist; no real person), Engineer,
Devil's Advocate, Naive User, Maestro (silent until the stop condition).

**Dynamic roles (3, each owns a dimension that could kill the plan):**

- **Role: The Accountant** — mandate: unit economics per solved task; signature
  question: *"Does the child's cost buy any quality?"*; qiyas tool: Non-causation
  and Material difference; red line: no cost claim that omits a spawned child.
- **Role: The Benchmark Scientist** — mandate: measurement validity; signature
  question: *"Is this difference in the agent, or in the ruler?"*; qiyas tool:
  Invalid premise, Counter-case; red line: no conclusion from an arm whose child
  usage is unknown, and no pooling of n=1 runs.
- **Role: The Ops Auditor** — mandate: deployment, recursion and runaway spend;
  signature question: *"What happens when this succeeds?"*; qiyas tool: Second-order
  effect; red line: never enable a delegation path that a child can re-enter without
  a depth or cost stop.

## Step 2 — Qiyas cards

**P1 — Repoint the Smolagents preset's ordinary `subagent` row at provider
`smolagents` (keep `subagent_fork` → `fork`).**
*Asl:* the installed `smolagents_delegate` row already runs the same provider; DSH
ships provider-parameterised delegation (`spawn`, `fork`). *'Illa:* the tool's
`provider` field selects the backend, and the backend's `start()` returns the
child's text result; the child is a real CodeAgent. *Tanqih:* the tool's *name* is
incidental — `subagent` vs `smolagents_delegate`. *Conditions:* provider registered
before mount; `maxDepth: provider-managed`; consumer accepts text-only output, no
model override, no structured output, no continuation.

**P2 — Mount `smolagents_delegate` on the host plane so every preset's agent can
delegate to the package.**
*Asl:* `smolagents-run-host` already provides `smolagents_run` to every agent and
to spawned subagents from one host row. *'Illa:* host-plane tools are inherited by
every agent and child in the profile; one row avoids touching four shipped presets.
*Tanqih:* the specific tool name. *Conditions:* unique name (no duplicate with a
preset row); child recursion is closed (F5); schema overhead paid by every agent.

**P3 — Spawn a harness child that selects the Smolagents preset
(`provider: spawn`, `agentPreset: smolagents`).**
*Asl:* `spawn` supports independent presets (`capabilities.agentPreset = true`).
*'Illa:* the child harness agent then carries the package's tool and persona.
*Tanqih:* "uses the package" is not "runs on the package": the loop remains the
harness. *Conditions:* adoption (F8) and an extra layer of harness turns.

**P4 — Override the shipped standard/ptc/creator preset declarations so their
`subagent` rows use the package provider.**
*Asl:* the composition skill's "change a shipped preset" mechanism: override the
`preset-<id>` loader row and restate the complete config. *'Illa:* one edit changes
the default for every agent of that preset. *Tanqih:* the restated plugin list.
*Conditions:* the shipped list is copied and maintained across harness upgrades;
capability gaps (F2), Team incompatibility (F9).

**P5 — Make Agent Teams teammates run on the package through the provider seam.**
*Asl:* `tool-agent-team` accepts `freshProvider`/`forkProvider` names.
*'Illa:* teammates are continuable children. *Tanqih:* the provider name.
*Conditions:* the continuation manager, not the provider, owns later turns and the
child session; a one-shot provider supplies only a seed — so this is not a routing
change but a new team-runtime integration.

**P6 — Make the delegated run's cost and time observable on failure (runner error
path + tool/provider result), and define the fair metric.**
*Asl:* the success path already returns tokens and steps (`tool.ts:87-100`).
*'Illa:* a comparison must see every token and second the parent's decision
consumed; the failure path currently hides both (F6). *Tanqih:* the exact wording
of the summary. *Conditions:* summed step usage (input/output per step; cache =
total − input − output), wall measured around `child.run`, artifacts written on
failure too, schema kept stable (render text, not new required fields).

## Step 3–4 — The debate (condensed; every attack names its objection)

**Expert (invariants).** (i) A sub-agent's cost belongs to the same ledger as the
parent, or no cost comparison exists. (ii) The sub-agent's *loop* is chosen by
composition, never by a prompt; F8 is the proof. (iii) Continuable and one-shot are
different seams; do not mix them in one benchmark. (iv) The hard ceiling is a
measurement contaminant, not an agent property. (v) The installed bundle is the
live truth; a working-tree change that is not installed measures nothing.

**Engineer (first plan).** "Cheapest complete answer: P4 + P5 — override the shipped
presets so every spawn becomes a package child, and point the Team providers at
`smolagents`; then one benchmark covers every arm. Precedent: the provider seam
already accepts `spawn` and `fork`, so another provider should be symmetric."

**Devil's Advocate.** *Fatal flaw 1 — Invalid premise (P5):* the Team seam does not
hand later turns to the provider (F9); naming `smolagents` in `freshProvider`
would produce a harness child with a package seed at best, or a mount failure.
*Fatal flaw 2 — Material difference (P4):* the override restates the complete shipped
preset (F4's skill states it), so every harness upgrade that edits a preset silently
freezes the user's copy; and the package provider cannot serve fork/structured/
continuation semantics the shipped preset advertises. *Fatal flaw 3 — Non-causation
(P1 without P6):* the previous comparison's "package" arm was cheaper in the
autonomous case precisely because it never used the package (F8); repointing a tool
will not fix the ruler.

**Accountant.** "The fair numbers are now on the table: the forced arm is 195,853
billed—+70% over Standard and +103% over the autonomous arm—for zero measured quality
gain (all arms pass). The child added 59.1K billed, 960K processed, 27 model turns,
31 tool calls and 209.7 s for that zero. That is not an argument against routing; it
is an argument against claiming a saving before a successful child exists. My red
line: any future table must show parent+child in one row."

**Benchmark Scientist.** *Invalid premise:* "the package is expensive" from this run
is unsupported — the child was killed by the cap, so the observed number is the cost
of a *failed* delegation plus recovery, not of a completed one. *Counter-case:* the
fastest, cheapest arm (autonomous, 96.4K/232 s) did no package work, so treating it
as a package result is a spurious correlation. *Measurement verdict:* the forced arm
is not comparable until (a) the ceiling is raised, (b) failure usage is reported, and
(c) the child's own result and wall are in the parent-visible record. Only then is a
n=3 prereg meaningful.

**Ops Auditor.** *Second-order effect (P2/P1):* if a package child sees the delegation
tool (F5), one forced call can nest children without a depth counter; each nested
child has its own 60-step/1M-token/wall caps, so the aggregate can still drain the
account. Before any host-wide mount: exclude the delegation tools from the child tool
plane by default, keep the wall cap, and smoke-test the mount (a duplicate tool name
fails the session, not the patch). Also: a preset edit is inert until the bundle is
installed and the GUI restarted — budget for that.

**Naive User.** *Fatal flaw (product view):* "I open the default Creator preset. If its
`subagent` still runs the old way, the package is a decoration I have to discover;
and if the only way to use it is a second delegation tool with a longer name, I will
not use it. But don't force it on me either — last run the package child died and
cost me 8 minutes." *Reality check:* the cause "sub-agents will use the package"
does not exist for default users yet; only in the Smolagents preset.

**Revision 1 (Engineer, visible change).** "I drop P4 and P5. Ship P6 first, then T-97
(ceiling), then P1 in the preset we own. P2 stays as an opt-in host row only after
the recursion guard and a mount smoke test. P3 is a fallback experiment, not a plan.
Team work becomes a recorded decision (blocked), not a task."

**Devil (attacks the fix).** *Counter-case (P1):* even with usage surfaced, a
text-only child may be worse at single-package work than the harness child that has
fork context and approval gating; repointing `subagent` in the Smolagents preset
trades capability for loop identity. *Engineer:* "Then the forced retest must include
a direct harness-child arm as a control; if the package child loses on quality or
cost per solved task, the routing stays opt-in." *Accepted: control arm added.*

**Accountant.** "One more condition: when the child dies, the parent's recovery cost
is part of the package path. The retest decision must use the whole parent+child
bill, not the child alone." Accepted.

**Ops.** "And record the *installed* bundle hash and GUI session id in the result,
or the numbers cannot be reproduced after the next restart." Accepted.

**Benchmark Scientist.** "Preregister the pass rule before the retest: hidden test
pass, child state success, child processed ≤ 2.5M, parent+child billed ≤ 250K for
task A, wall ≤ 900 s; otherwise the result is 'delegation stays opt-in'." Accepted;
these thresholds are planning assumptions, not measured facts.

**Naive User.** "Fine — but do not call the package the default until I can see one
successful child in a normal preset." Accepted as the adoption gate.

**Stop condition:** round 3 brought no new objection; one branch dropped (P4), one
dropped (P5), one suspended (P3), one downgraded (P2), two survive (P1, P6) plus T-97.

## Step 5 — Maestro's verdict

### Verdict table

| branch | ruling | Asl → 'Illa | constraint the objections imposed |
| --- | --- | --- | --- |
| **P6** fair accounting (T-98) | **Survived, first** | success path already returns usage → failure path must report the same | sum step usage; cache = total−in−out; wall around `child.run`; artifacts on failure; schema stable |
| **T-97** raise/expose the run ceiling | **Survived, second** | `RUN_LIMITS_CEILING` clamps callers → ceiling is a contaminant | ceiling > observed need; host row `maxTotalTokens`; restart; retest forced before T-96 |
| **P1** preset `subagent` → `smolagents` | **Survived, third** | `smolagents_delegate` already runs the provider → a tool row can name it | preset-owned only; `maxDepth: provider-managed`; keep `subagent_fork` = fork; smoke test |
| **P2** host-plane delegate for all presets | **Downgraded** | host row already reaches every agent → opt-in, not default | recursion guard + unique name + mount smoke test; measure adoption; schema cost |
| **P3** spawn child with Smolagents preset | **Suspended on test** | spawn supports preset selection → child loop is still harness | only if explicit tools show 0 adoption; adds a layer; not a benchmark arm by default |
| **P4** override shipped presets | **Dropped** | one edit changes defaults → complete restated config | brittle under harness upgrades; cannot serve provider capabilities it does not have |
| **P5** teammates on package via provider seam | **Dropped** | team accepts provider names → continuation manager owns turns | not a provider change; needs a resumable package session + team-runtime integration; record decision T-100 |

### Step Zero — the cheapest falsification test (after T-98 + T-97)

One run, same task A, same forced sentence, same route, fresh worktree, installed
bundle hash recorded. Read the child's outcome and the **parent+child** totals.

| result | decision |
| --- | --- |
| child success, hidden test passes, child processed ≤ 2.5M, total billed ≤ 250K, wall ≤ 900 s | continue: one n=1 matrix (Standard, Creator+PTC, Smolagents autonomous, Smolagents forced) then prereg n=3 on task B; then decide default vs opt-in |
| child success but any threshold exceeded | delegation stays opt-in; do not change persona/default claims; run the adoption-only test |
| child dies again (limitTotalTokens / maxWallMs) | stop; fix the ceiling/wall first; no T-96 spend; no routing change |
| child success but hidden test fails | quality drop from routing: revert P1 to opt-in; keep T-98/T-97 |

Continue/kill metrics for a default routing claim (preregister, n=3, task B):
adoption ≥ 2/3 unprompted; total billed per solved ≤ 1.2× the best parent-only arm;
hidden pass at least equal to parent-only; no run without a child usage record.

### Solution (ready to execute)

**Phase 0 — measurement honesty (T-98, no owner approval needed).**
1. `runner.ts`: add `wallStartedAt` before `child.run`; on the error path sum
   `rawSteps[].tokenUsage` into `{inputTokens, outputTokens, totalTokens}`, compute
   `cache = total − input − output`, set `timing.wallMs`, write them into
   `run.json`/`trace.json`/transcript, and include the summary in the thrown error.
2. Success path: add `timing.wallMs` if absent; keep the existing token shape.
3. `tool.ts` render: append `billed X / processed Y / wall Z s` as text (no schema
   change). `provider.ts`: append one summary line (run id, steps, usage, artifacts)
   to the delegate output; keep diagnostics task-free.
4. Test: `test/bridge.test.mjs` — a failing child's artifact reports non-zero usage
   and a wall; a success artifact keeps its current values. This closes the observed
   zeroed-usage regression (F6).

**Phase 1 — T-97 (owner yes + one restart).** Raise `RUN_LIMITS_CEILING.maxTotalTokens`
to 5,000,000 (or expose it; whichever the owner approves), budget tests + changeset +
`pnpm gate`; set host `maxTotalTokens: 2_500_000` (2.5× current need); reinstall the
profile bundle; restart once; record installed hash.

**Phase 2 — P1 smoke test.** In the installed Smolagents preset change the
`tool-subagent` row to `{ provider: smolagents, toolName: subagent, maxDepth:
provider-managed }`; keep `subagent_fork` on `fork`; remove the preset's duplicate
`smolagents_delegate` row (the generic name is enough; the host row in P2 can own
the explicit name later). Add the recursion default in `runner.ts`:
`excludeTools` defaults to the delegation names (`subagent`, `subagent_fork`,
`smolagents_delegate`, `smolagents_run`, `workflow`). Fresh-session smoke test:
parent calls `subagent` once, child runs, parent reads the artifact; then the
Step Zero run above.

**Phase 3 — P2 only if measured.** Add a host row `smolagents_delegate` for other
presets after the smoke test; count adoption over the next 3 natural sessions; keep
or remove by the adoption threshold.

**Phase 4 — decision record (T-100).** Write "Agent Teams on the package: not through
the provider seam" with F9 as evidence; revisit only if the package gains a resumable
multi-turn session and the team runtime can drive it.

### Risks and mitigations

- **Recursion / runaway spend** → child delegation tools excluded by default; wall,
  step and token caps stay; P2 never enabled before the guard.
- **Duplicate tool name fails a session** → remove the preset delegate row before a
  host row of the same name; verify with a mount smoke test, not just a patch diff.
- **Installed ≠ working tree** → reinstall + restart + record hash/session id.
- **Provider path unverified** → smoke test before benchmark; add a provider test so
  the delegate arm is not untested code.
- **Cost proxy assumption** → keep the 10:1 cache label; claim no dollar figure.
- **Capability trade** (text-only child vs fork/structured/approval) → qualify the
  routing claim: "the loop runs the package"; do not claim feature parity.
- **n=1 variance** → prereg n=3 before a default claim; no pooling.

### First action today

Implement Phase 0 (T-98) and add the fair-totals table to the pilot report. Then ask
the owner for the T-97 yes (ceiling change + host budget + one restart). The council
recommends answering the owner's routing question as **P1 now, P2 measured later,
P4/P5 not now**, and confirming which meaning of "sub-agent uses the package" he
wants before Phase 2: (a) the child loop is the package (recommended), (b) the child
is a harness agent carrying the package tool (P3), or (c) every preset's default
subagent is the package (P4, dropped by this council).
