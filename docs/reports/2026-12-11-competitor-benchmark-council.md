# Competitor benchmark — council report

**Contract**

- **Role:** the decision record for the question "can we compare and benchmark this package against competitor frameworks, and what would that actually show?" It states what is already known, what the council ruled, and the staged benchmark design with its spend gates.
- **Mutability:** history pinned to the revision it was written at. A later stage gets its own report; this one is not rewritten to absorb new results.
- **Read when:** deciding whether to spend on a live benchmark, or asking what the package's defensible differences are.
- **Update when:** never for this revision.

- **Date:** 2026-12-11 (Asia/Baghdad).
- **Method:** `qiyas-council` skill, Mode C merged — four fixed roles (Expert, Engineer, Devil's Advocate, Naive User), one silent Maestro, and two dynamic roles (Benchmark Methodologist, Ecosystem Analyst).
- **Owner gate:** no paid benchmark has been approved. Stage 0 costs no provider tokens and is proposed to start now. Stage 1 is suspended behind an explicit owner yes and, for the cross-framework arm, an owner-provided model endpoint.
- **Question:** "compare and do a bench on our package and other competitor packages or frameworks in the same field, so we can see our gap and our pros/cons."

## 0. The answer in one screen

**Yes, but not as one big leaderboard.** The evidence says a broad live benchmark would be expensive and mostly measure the model, not the framework. The council recommends:

1. **Stage 0 — free, start now.** A measured comparison of package surface, install tree, cold start, time-to-first-agent, browser capability, and a source-verified capability matrix across the runtime and platform archetypes. No model calls, no provider spend.
2. **Stage 1a — gated, cheap.** Our `CodeAgent` vs our `ToolCallingAgent` on compositional tasks through the existing DSH bridge route. This tests our central architectural bet before any competitor adapter is built. Approximate 30 runs, 2–3M processed tokens, owner yes required.
3. **Stage 1b — gated, cross-framework.** Ours vs OpenAI Agents SDK JS (and optionally upstream Python smolagents) on 3 programmatic tasks × 5 repeats. Requires an owner-provided OpenAI-compatible endpoint and key, a frozen pre-registration, and a cap of 10M processed tokens.
4. **Do not do:** a 12-framework live ranking, GAIA/SWE-bench/Terminal-Bench, vendor-claim comparisons, or a public ordinal leaderboard. Each fails validity, cost, or both.

The defensible difference is narrower than the old planning claims: **a default in-process QuickJS sandbox in the agent loop, a browser/isomorphic core that can run the loop in-tab, upstream-compatible code-action semantics, and a very small install surface.** Sandboxes are no longer unique — OpenAI, AI SDK, Mastra, ADK and Pydantic AI now ship them — so the claim to test is "zero-setup, in-process, portable sandbox plus code actions", not "sandboxing".

## 1. What is already known (no new spend)

### 1.1 The research base

`docs/research/competitors/` holds 22 dives, 565 gap rows (512 keyed to baseline ids), bucketed C146 / A201 / D128 / B85, and a synthesis that says no benchmark was ever run and no speed or token claim exists. `_synthesis/00-our-baseline.md` line 171 records `DS-08` — "a benchmark or performance harness" — as absent. That is precisely the gap this request fills.

Two earlier claims did not survive that study: "code-as-action with a sandbox is our differentiator" and "the typed event stream is ours alone". The browser/isomorphic claim survived. This council adds a third correction: the October claim "nobody ships a QuickJS-WASM default executor as a library" is now false — the Vercel AI SDK ships `@ai-sdk/code-mode` on QuickJS, and OpenAI, Mastra, ADK and Pydantic AI ship sandbox or code-execution paths.

### 1.2 Measured package and adoption facts (2026-12-11)

All rows below were collected from the npm registry, PyPI JSON, GitHub REST, and the npm downloads API on 2026-12-11; the raw values are in `.dsh/bench/2026-12-11-competitors/static-facts.json`.

| Package | Version | Published surface | Files | Declared deps | License | npm downloads/week |
| --- | --- | --- | --- | --- | --- | --- |
| **smolagents-ts** | 0.4.0 | 20.7 KiB | 19 | 6 (workspace) | Apache-2.0 | **532** |
| @openai/agents | 0.23.2 | 23.1 KiB | 43 | 4 | MIT | 2,239,384 |
| @langchain/langgraph | 1.7.8 | 4.46 MiB | 636 | 4 | MIT | 5,655,466 |
| @mastra/core | 1.89.0 | 43.8 MiB | 2,557 | 30 | Apache-2.0 | 3,735,909 |
| ai (Vercel AI SDK) | 7.1.4 | 8.37 MiB | 753 | 3 | Apache-2.0 | 49,957,210 |
| @google/adk | 2.6.0 | 14.04 MiB | 1,216 | 23 | Apache-2.0 | not collected |

Caveat: these are published package surfaces, not full install trees. Meta packages delegate to dependencies; the full install tree is the first thing Stage 0 must measure. The comparison is still useful as a floor: our 13 packaged tarballs total 661.5 KiB, the core bundle is 265.9 KiB raw / 65.0 KiB gzip, and a facade cold import took a median 278.6 ms (range 275.8–466.1 ms, 5 runs) and about 72 MiB RSS, with 147 exports.

Adoption is the uncomfortable column:

| Project | GitHub stars | Downloads |
| --- | --- | --- |
| smolagents-ts | 0 | 532/week npm |
| openai-agents-js | 4,082 | 2.24M/week npm |
| langgraphjs | 3,459 | 5.66M/week npm |
| mastra | 30,140 | 3.74M/week @mastra/core |
| smolagents (Python) | 30,767 | 739,265/month PyPI |
| CrewAI | 61,738 | 2.48M/month PyPI |
| google/adk-js | 1,524 | not collected |

Stars and downloads bound attention, not quality; PyPI monthly counts include CI and mirrors. But a 0-star, 532-download package does not get to publish a ranking and be believed. The benchmark's first job is evidence for us and for a launch, not a scoreboard.

### 1.3 Which comparisons are even valid

The competitor set is not one kind of object:

- **Agent runtimes:** smolagents-ts, upstream smolagents, OpenAI Agents SDK, Pydantic AI.
- **Orchestration layers:** LangGraph, LangChain.js.
- **Platforms around a runtime:** Mastra, Google ADK, Agno, CrewAI.
- **Adjacent layers, not orchestrators:** Vercel AI SDK (model/streaming/code-mode layer; its agent surface is growing, but ranking it as an agent framework is a category error).

A weighted "overall score" would be meaningless. The report therefore separates runtime capability (loop, sandbox, resume, tracing), platform capability (server, UI, deploy, evals), and developer experience (install, cold start, time-to-first-agent, docs). "Pros/cons" is a profile, not a rank.

### 1.4 Fact-check: two cells in the research input were wrong

The agent fact base assembled for this council said smolagents-ts had no multi-agent support and no observability. A source check on 2026-12-11 found:

- `packages/core/src/agent/managed-agent.ts` exports `managedAgent()`: a child agent exposed to the manager as a callable tool, with an output schema and a rendered report. That is upstream's managed-agent pattern. What we do **not** have is peer handoffs, a supervisor graph, or a graph runtime.
- `packages/core/src/monitoring/otel.ts` exports `toOtlpExport()` and `createOtlpHttpExporter()`: an OTLP/HTTP JSON exporter over a typed span tree. What we do **not** have is a hosted trace UI or a vendor backend.

This is the strongest argument for Stage 0: vendor docs and model summaries are not evidence. Every cell in the comparison must be verified against source or a run before it is published. The corrected matrix is a deliverable, not an assumption.

## 2. The council

### 2.1 Roles

| Role | Mandate |
| --- | --- |
| Expert | Agent-runtime architecture and market position; separates category from capability. |
| Engineer | Builds and measures the harness; owns parity, credentials, instrumentation, cost. |
| Devil's Advocate | Attacks the premise, the cost, the validity, and the second-order effects. |
| Naive User | Represents the developer who will actually choose a package. |
| Benchmark Methodologist (dynamic) | Validity: n, variance, contamination, controls, kill criteria. |
| Ecosystem Analyst (dynamic) | Adoption, distribution, docs, lock-in, and what a benchmark can and cannot change. |
| Maestro (silent) | Hears all, rules last, may downgrade or drop any proposal. |

### 2.2 Qiyas cards

**Card A — the staged benchmark**

- **Al-Far' (branch):** a benchmark program for smolagents-ts against peer frameworks, run in stages.
- **Al-Asl (root):** controlled software-benchmark practice — Harness-Bench's fixed model/varied harness design, Agent Spec's one-spec/native-runtime design, and the project's own T-90/T-92 three-arm precedent.
- **Al-'Illa (effective cause):** frameworks differ in token overhead, orchestration, failure recovery and developer experience, not in raw model capability. Only paired, repeated, fixed-model runs can attribute those differences to the framework. A free static stage decides whether a paid task stage is worth running.
- **Tanqih al-Manat (verification of the condition):** remove model choice, task domain, vendor claims, unequal tools/prompts, n=1, unpriced dollar estimates and public-benchmark contamination; retain a pinned model, identical tools and prompts, native implementations, programmatic graders, n≥5, pre-registration, raw traces, and a token cap.
- **Conditions:** Stage 0 needs no credentials; Stage 1a needs a bridge spend yes; Stage 1b needs an owner endpoint/key and a 10M-token cap. If any condition fails, the stage does not run.

**Card B — the feature/developer-experience comparison**

- **Al-Far':** a capability and DX comparison without model calls.
- **Al-Asl:** capability audit and developer-tooling analysis (the existing 22-dive study is the root).
- **Al-'Illa:** install surface, time-to-first-agent, browser reach and table-stakes features decide adoption before task performance does; and stale docs mislead, so cells must be source-verified.
- **Tanqih:** date-stamp every row; separate runtime from platform; cite a source per cell; verify our rows against local source; no performance claim from a feature table.
- **Conditions:** 12 rows, a named evidence link per cell, a local source check for ours, and a reproducible measurement script.

**Card C — the public leaderboard**

- **Al-Far':** rank frameworks on a public benchmark and publish ordinal results.
- **Al-Asl:** public leaderboard practice (GAIA, SWE-bench, Terminal-Bench).
- **Al-'Illa fails:** public leaderboards score a (model, scaffold) pair, are contaminated, infrastructure-bound, and cannot certify a framework square; the vendor-claim trap is exactly this error.
- **Verdict:** rejected. The council does not need to test a practice whose causal condition is known to fail.

### 2.3 The exchange (condensed)

**Expert.** The question is not "are we better". The research already says task success is model-dominated; a controlled 5-framework × 6-model × 3-task study found frameworks differed on token overhead and graceful degradation, not on success. Our architectural bet is code actions plus a sandbox. That is testable against our own tool-calling arm before we build three competitor adapters.

**Engineer.** Then the first blocker is credentials. This shell sees no `OPENCODE_GO_API_KEY`, `OPENAI_API_KEY`, `HF_TOKEN` or any other provider key. The DSH bridge child has a model through the harness, but competitor SDKs cannot borrow that route without a custom adapter. We can measure package, DX and our own two arms for free or cheaply; we cannot run competitor tasks today.

**Devil's Advocate.** Even with a key, 45–60 runs cannot separate frameworks from noise. The methodologist's own numbers say only differences above roughly 20–25pp are distinguishable at that sample size, and temperature 0 is not determinism — up to a 15% spread across ten runs. We would spend 10M tokens to learn that a 532-download library is not LangGraph. Meanwhile the real gaps are platform features: per-super-step checkpoints and time travel, sessions that persist automatically, hosted tracing, eval suites, Studio, provider routing. A benchmark does not close any of them.

**Naive User.** I do not care about GAIA. I care whether I can install the thing and have an agent in five minutes, whether it runs in a browser without a server, and whether it drags in 40 MB of dependencies. Show me that, and show me when I should pick the other one.

**Methodologist.** The literature agrees with the Devil's Advocate about variance and disagrees about fatalism. Harness-Bench exists to fix the model and vary the harness; Agent Spec holds one specification and reimplements it natively; HAL ran 21,730 rollouts for about $40,000 and still found its own cost accounting inflated by double-counting. The answer is not "no benchmark"; it is "a small paired experiment with pre-registered metrics and kill criteria", and a pilot that says it is directional.

**Ecosystem Analyst.** The adoption numbers are the elephant: 0 stars and 532 weekly downloads against 2.2M, 3.7M and 5.7M for the JS peers. A benchmark is not distribution. But a reproducible, honest comparison is launch content and a developer tool; it answers the Naive User's questions. Stage 0 is the content; Stage 1 is the evidence.

**Expert.** And our own fact base was wrong in two cells. That is not an embarrassment; it is the reason Stage 0 must verify. It also sharpens the claim: we have managed agents as callable tools and an OTLP exporter, but no handoff graph and no hosted trace UI. Say that precisely.

**Engineer.** Stage 0 can run with zero provider tokens. We already have package surface, adoption, cold import, and the feature base. What remains is install-tree size, peer cold import, quickstart LOC, browser reproduction, a current-version feature audit, and optionally an offline replay harness. One engineer-day.

**Devil's Advocate.** And after Stage 0, what decision changes? If we are 10× smaller and browser-capable, we knew that. If we are missing platform features, we knew that too. The only new fact is whether users care — and no benchmark measures that.

**Ecosystem Analyst.** The benchmark measures what docs cannot: cost per success and failure modes. That is not mainly for users; it is for us to decide whether to keep investing in code-as-action. If our own CodeAgent does not beat our ToolCallingAgent on compositional tasks, the differentiator is marketing, not engineering.

**Expert.** Then the cheapest live arm is ours only: CodeAgent vs ToolCallingAgent through the DSH bridge, no new credentials, about 30 runs. Test the central bet before asking for competitor keys.

**Engineer.** That is Stage 1a. It still needs an owner spend yes, because the bridge route is unpriced and tokens are the budget. Stage 1b is cross-framework and needs an endpoint.

**Methodologist.** Pre-register both, and do not pool them. Stage 1a isolates action mode inside one scaffold; Stage 1b adds a framework and a language/runtime confound. Different claims, different reports.

**Naive User.** Can I at least get a table that tells me which one to pick?

**Expert.** No single winner. A decision table with "use ours if browser/no-setup/small; use LangGraph if durable HITL and time travel; use Mastra if you want a platform; use OpenAI if you are OpenAI-native" — that is the honest output.

**Devil's Advocate.** Write that table. It may hurt: it tells some users not to pick us. But it is the only comparison that survives scrutiny.

### 2.4 Objection ledger

| # | Objection | Type | Response | Status |
| --- | --- | --- | --- | --- |
| O1 | Task success is model-dominated; a framework benchmark measures noise. | Naqd (invalid inference) | Measure cost per success, token overhead, steps, failure taxonomy and DX; treat pass@1 as secondary and paired. | Answered by design |
| O2 | A library is being compared with platforms; platform features inflate competitors. | Farq (false equivalence) | Separate runtime, platform and DX columns; no weighted total. | Answered |
| O3 | Adoption, not benchmarks, is the bottleneck. | Non-causation | True; the benchmark is evidence/content, not distribution. Keep adoption work separate. | Partly open |
| O4 | We already know the feature gaps; a benchmark adds nothing. | Invalid premise | We do not know performance, token overhead or time-to-first-agent; those are the new facts. | Answered by Stage 0 |
| O5 | No provider credentials exist, so a live benchmark cannot run. | Reality check | Stage 0 free; Stage 1a via bridge; Stage 1b gated on owner endpoint. | Open gate |
| O6 | Publishing unfavorable results could hurt adoption. | Second-order | Publish a profile with limitations and no ordinal ranking; honesty is the only defensible launch asset. | Accepted risk |
| O7 | 45–72 runs at 100–300k tokens each is 4.5–21.6M tokens; the owner is cost-sensitive. | Reality check | Cap Stage 1b at 10M; 3 arms × 3 tasks × 5 runs; stop and report directional if the cap binds. | Answered by cap |
| O8 | Native implementations differ; JS vs Python confounds code-agent comparison. | Farq | Same-language arm (ours vs OpenAI JS) is primary; upstream Python is optional secondary with the confound stated. | Answered by design |
| O9 | A benchmark with n=5 cannot rank frameworks. | Naqd | It cannot; the report will not rank. It can show paired effect sizes and failure modes. | Accepted |

### 2.5 Forced evolution

1. **Original:** "benchmark against all major competitors on standard benchmarks."
   **Objection:** cost, model confounding, contamination, no credentials.
   **Revised:** two stages; free static/DX first; narrow paired live experiment only if a hypothesis survives.
2. **Original:** "use a public leaderboard or GAIA score."
   **Objection:** model×scaffold confounding, leakage, infrastructure, no framework signal.
   **Revised:** private programmatic tasks derived from real package use; no public benchmark score.
3. **Original:** "publish a ranking."
   **Objection:** n=5 resolution, CI width, vendor-claim trap.
   **Revised:** publish paired results with intervals, raw traces, and a decision table; no ordinal rank when intervals overlap.
4. **Original:** "measure task success only."
   **Objection:** our differentiators (browser, sandbox, size) are invisible in task success; the Naive User cares about DX.
   **Revised:** primary metrics are cost per success, token overhead and time-to-first-agent; task success is secondary; browser is a qualitative/functional check.

## 3. Benchmark design

### 3.1 Stage 0 — free, start now

**Question:** how does the package compare on the things a developer can measure before spending a model token?

**Deliverables:**

1. **Package surface:** published size, file count, declared dependencies, license, engines, ESM/types; full install tree with `npm install --ignore-scripts` in a clean directory and disk size measured; optional bundle size for the browser entry.
2. **Cold start:** median of 5 fresh-process imports for ours and each installed peer; RSS; report the command.
3. **Time-to-first-agent:** count the lines and prerequisites of each project's quickstart (key, server, DB, CLI); reproduce at least ours.
4. **Capability matrix:** 12 rows, runtime/platform/DX separated; a source link per cell; local source check for our rows; date stamp. Start from the council's fact base and correct it where source disagrees.
5. **Browser check:** reproduce the zero-key, in-tab loop with the QuickJS executor; record browser, bundle size, whether a server or key is needed. This is a functional demonstration, not a speed claim.
6. **Optional offline replay:** a scripted model through each framework's model seam on one fixed trajectory; measures per-step overhead and tool dispatch without provider spend. Only if Stage 0a raises a specific runtime question; it cannot support a task-success claim.

**Peers:** upstream Python smolagents 1.26.0, OpenAI Agents SDK JS 0.23.2, LangGraph JS 1.7.8, Mastra core 1.89.0. Vercel AI SDK 7.1.4 is adjacent and should be labeled as such, not ranked. ADK JS and CrewAI/Pydantic AI are optional rows if install cost stays bounded.

**Acceptance:** a report section with measured values, the command that produced each, date, and explicit "not measured" cells. No task-success, speed or ranking claim. Cost: 0 provider tokens, about one engineer-day.

**Kill/stop:** if peer installs cannot be completed within the day (network, peer-dependency conflicts), publish the partial table with the failure named; do not silently substitute vendor claims.

### 3.2 Stage 1a — CodeAgent vs ToolCallingAgent (gated)

**Hypothesis H1:** on compositional tasks with at least three dependent tool calls, our CodeAgent reaches equal or higher pass@1 with fewer model steps and processed tokens than our ToolCallingAgent.

**Design:** 2 arms × 3 tasks × 5 repeats = 30 runs, plus 20% reruns; one pinned model through the DSH bridge; same tools, prompts, max steps and limits; programmatic graders; cost cap 2–3M processed tokens. This isolates action mode inside one scaffold, so it is the cleanest test of the code-action bet. It needs an owner spend yes but no new provider key.

**Tasks:** (1) eight-call API workflow with a transient failure and a final-state check; (2) multi-step data reconciliation over fixture files with an exact JSON answer; (3) a small repo repair verified by tests. Tasks are private, short, and fully programmatic.

**Metrics:** pass@1 per cell (report 5/5, not a percentage), processed tokens per success, model calls, wall p95, tool calls, failure taxonomy, and the token ratio between arms.

### 3.3 Stage 1b — cross-framework (gated)

**Hypothesis H2:** on the same tasks, our CodeAgent has a lower processed-token cost per success than a same-language tool-calling peer (OpenAI Agents SDK JS), without a pass@1 regression larger than the interval.

**Arms:** ours CodeAgent, ours ToolCallingAgent (control), OpenAI Agents SDK JS. Optional fourth arm: upstream Python smolagents CodeAgent, only if a Python reference is explicitly wanted; its language/runtime confound is disclosed and not pooled.

**Design:** 3 arms × 3 tasks × 5 repeats = 45 runs, plus 20% reruns; cap 10M processed tokens. Same tasks, tools, prompts, max steps (12), timeouts, retry budget and temperature (0). Native implementation from one specification per framework; report LOC and config per arm as a parity audit. Randomize run order; clean directories; store full traces.

**Metrics:** pass@1 with 95% intervals, cost per success (processed tokens; cache reported separately; no dollar figure while the route is unpriced), model calls, tool calls, wall p95, framework LOC to parity, and failure taxonomy.

**Kill criteria (declare inconclusive if any holds):**

1. Ceiling/floor: every arm passes or fails every run on a task.
2. Interval too wide: the 95% interval on the between-arm difference exceeds the smallest effect we would act on (20pp).
3. Within ≥ between: run-to-run variance inside an arm is as large as the gap between arms.
4. Parity failure: tool schemas, prompts, step limits or retries differ in a way the audit cannot justify.
5. Contamination: a trace shows benchmark lookup or answer leakage.
6. Budget stop: the cap binds before n=5; report directional only.

**Hard gate:** no run before (a) the owner provides an OpenAI-compatible base URL, model id and key through the environment (never the repo), (b) the owner approves the token cap, and (c) this design is frozen in a pre-registration file. The process environment currently has no provider key; this is a real blocker, not a paperwork step.

### 3.4 What we will not do

- A 12-framework live leaderboard; the adapters and the spend are not justified by the expected resolution.
- GAIA, SWE-bench Verified, Terminal-Bench, WebArena or OSWorld: contamination, infrastructure, model dominance, or all three.
- Vendor numbers as evidence: the CrewAI "5.76× faster" claim came from one example; the smolagents "30% fewer steps" is a vendor claim; the AI SDK's own "16M weekly" is contradicted by npm's 49.96M.
- A dollar cost figure on an unpriced route. Tokens are the budget unit.
- An ordinal ranking when intervals overlap.

## 4. Maestro verdict

| Proposal | Verdict | Change | Why |
| --- | --- | --- | --- |
| Broad live benchmark against all competitors | **Dropped** | — | Cost, model confounding, no credentials, no decision it would change. |
| Public leaderboard / standard benchmark score | **Dropped** | — | Contaminated, infrastructure-bound, scores a model×scaffold pair. |
| Feature matrix only | **Downgraded** | Becomes Stage 0 input, source-verified | Necessary but not sufficient; it cannot show performance or DX. |
| Stage 0 free package/DX/feature comparison | **Survived** | Start now | Zero provider cost; closes the unknown that can be closed today. |
| Stage 1a ours-only code-vs-tool A/B | **Survived** | 30 runs, 2–3M cap, bridge route | Tests the central bet before competitor adapters; cheapest live evidence. |
| Stage 1b cross-framework paired bench | **Suspended** | 3 arms × 3 tasks × 5, 10M cap, pre-registration | Right experiment, wrong time: needs owner endpoint and budget yes. |
| Offline replay microbench | **Downgraded** | Optional Stage 0b | Measures overhead only; do it if Stage 0a raises a specific question. |
| Browser/isomorphic comparison | **Survived** | Functional check in Stage 0 | The one claim that survived the research; reproduce it, do not assert it. |

**Step Zero (falsification before spend).** Write the one-sentence hypothesis a paid benchmark would test. If Stage 0 cannot name a task where our architecture should produce a measurable difference, do not run Stage 1. If Stage 0 shows our install surface is not better than the peers' and our table-stakes gaps are the same ones already known, a paid task benchmark will not change adoption; fix the gaps first.

**Decision table.**

| Condition | Action |
| --- | --- |
| No owner endpoint/key, no Stage 1a budget | Stage 0 only; publish the static comparison; make no live claims. |
| Stage 0 cannot name a task/hypothesis | Stop; do not build adapters. |
| Stage 0 shows a large install/DX disadvantage and the known platform gaps | Fix gaps first; revisit the live bench after the next release. |
| Stage 0 comparable, owner approves 1a | Run the 30-run code-vs-tool A/B; publish paired tokens and pass@1. |
| 1a shows no code-action advantage | Downgrade the code-action marketing claim; do not spend on 1b yet. |
| 1a shows an advantage, owner approves 1b | Run the 45-run cross-framework bench with the endpoint and cap. |
| Intervals overlap or ceiling/floor | Report inconclusive; do not rank. |

**First action.** Create T-108 and execute Stage 0a: finish the install-tree, cold-start, quickstart and browser measurements; source-verify the capability matrix; publish the Stage 0 report section. Then ask the owner for the Stage 1 decision with the exact gate list.

**Maestro's one line.** *You do not need a leaderboard to know what you are; you need a small, honest experiment to know whether the thing you bet on actually works.*

## 5. Decision requested

1. **Stage 0 (free):** proceed now. No provider tokens, no owner spend; expected one engineer-day. If the owner objects, stop before the peer installs.
2. **Stage 1a (gated):** approve ~2–3M processed tokens through the existing bridge route for the 30-run CodeAgent vs ToolCallingAgent test. This is the cheapest live evidence and it needs no new provider key.
3. **Stage 1b (gated):** provide an OpenAI-compatible endpoint, model id and key through the environment, and approve a 10M processed-token cap. Without both, Stage 1b does not start.
4. **Publication:** no ranking and no speed/token claim until the paired results exist; publish profiles, intervals and limitations.

## 6. Sources and reproducibility

**Project records**

- `docs/research/competitors/README.md` — 22 dives, method and tiers.
- `docs/research/competitors/_synthesis/00-our-baseline.md` — baseline rows, `DS-08` absent.
- `docs/research/competitors/_synthesis/20-ranked-backlog.md` — release order.
- `docs/research/competitors/_synthesis/30-findings-about-us.md` — claim corrections.
- `.dsh/bench/2026-12-11-competitors/static-facts.json` — raw measured values.
- `docs/reports/2026-12-06-dsh-benchmark-preregistration.md` — the project's prior benchmark controls.

**Registry and adoption APIs (accessed 2026-12-11)**

- npm registry: `https://registry.npmjs.org/<pkg>/latest`; downloads: `https://api.npmjs.org/downloads/point/last-week/<pkg>`.
- PyPI: `https://pypi.org/pypi/<pkg>/json`.
- GitHub: `https://api.github.com/repos/<owner>/<repo>`.

**Method sources**

- Harness-Bench, `https://arxiv.org/abs/2605.27922` — fixed model, varied harness; tokens and cost per run.
- Agent Spec, `https://dl.acm.org/doi/full/10.1145/3786335.3813130` — one specification, native runtimes, pass^k.
- HAL, `https://arxiv.org/abs/2510.11977` — 21,730 rollouts, about $40,000, model×scaffold×benchmark sweep.
- Controlled 5-framework study, `https://doi.org/10.5281/zenodo.21300359` — task success mostly model-determined; token overhead differs.
- CrewAI benchmark critique, `https://studiomeyer.io/en/blog/crewai-5x-benchmark-paradox` — one example, over-generalized.
- Error bars for agent benchmarks, `https://arxiv.org/abs/2411.00640` — paired tasks, clustered standard errors.
- Contamination and benchmark auditing, `https://arxiv.org/abs/2410.06992` and `https://doi.org/10.48550/arxiv.2612.00693`.

**Competitor facts**

- OpenAI Agents SDK JS: `https://github.com/openai/openai-agents-js`, `https://www.npmjs.com/package/@openai/agents`.
- LangGraph JS: `https://github.com/langchain-ai/langgraphjs`, `https://www.npmjs.com/package/@langchain/langgraph`.
- Mastra: `https://github.com/mastra-ai/mastra`, `https://mastra.ai/docs`.
- Vercel AI SDK: `https://github.com/vercel/ai`, `https://ai-sdk.dev/docs/agents/overview`.
- Upstream smolagents: `https://github.com/huggingface/smolagents`, `https://huggingface.co/blog/smolagents`.
- Google ADK JS: `https://github.com/google/adk-js`.
- CrewAI: `https://github.com/crewAIInc/crewAI`.
- Pydantic AI: `https://github.com/pydantic/pydantic-ai`.
