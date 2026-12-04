# Remaining-work review — 2026-12-04

**Contract**
- **Role:** report — the consolidated answer to "what is not done, per the plans and the specs", with the council's ruling and the owner-approval list.
- **Mutability:** history — a dated record. Correct it by appending a new review, never by rewriting this one.
- **Read when:** planning the 0.2.0 cut, deciding whether the package is "finished", or preparing an owner decision.
- **Update when:** the work below lands; the next review is a new file, not an edit.

**Status:** complete. Five read-only audits plus the lead's verification; the audits changed nothing; this file is new.
**Repository:** E:/python_projects/smolagents_ts, HEAD 9e17751 (2026-11-28), main == origin/main, 0 unpushed commits, no stash.
**Scope:** plans, spec, decisions, tasks, handoff, code, packages, tests, docs, docs site, registry, CI, branches, competitor study. No live provider, sandbox, Docker, E2B or browser run was performed.

---

## 1. Verdict in one page

The code is not the problem. At HEAD there is no TODO/FIXME/TBD/HACK marker in packages, apps, examples or scripts; no skipped or TODO test except the deliberately credential-gated Docker live suite; all 13 packages have a README and a scoped AGENTS entry; every package pins its public surface; the gate is 11 ordered stages guarded by check-ci; dependency-cruiser plus an architecture probe prove core imports no node builtins; and the S7-S11 seams and the 0.2 features (multimodal input, provider fallback, local runtimes, retrieval, models-gateway, Pyodide worker, tool-output overflow, plugin host) each exist with tests. No code defect was found in HEAD that blocks a release.

The package is not finished because of six classes of work, in this order:

1. **Release.** 0.2.0 was never cut. npm serves 0.1.0 (cli 0.1.1); retrieval and models-gateway return E404; main is 38 commits and 7 changesets ahead; and the next push's CI audit job is already red because of the ws advisory GHSA-37g9-w4hg-h9qr (published 2026-12-01, after the last green run on 2026-11-28).
2. **Truth.** The context pack contradicts shipped reality in about two dozen places: no handoff entry since 2026-11-12 (so the 0.1.0 publish has no entry), docs/01 still calls exec-pyodide a non-goal and S6 in_progress, docs/02 has wrong machine facts, four plans carry stale statuses, docs/04 has no next work, context-pack.json lists 5 of 14 components, and HEAD edited past handoff entries against the append-only rule.
3. **Verification claims.** The local gate does not reproduce green: the Pyodide stdout integration test times out at its 5 s default while a first execute measures 13.1 s on this host (3/3 runs; passes at 60 s). Browser execution is claimed in README and G1 but no browser runner exists in the gate. E2B was never run live; Docker live is opt-in; multimodal live evidence is one Gemini run. The 2026-10-21 review's residual security items (DNS-rebinding SSRF, hosted-tool approval gap) remain.
4. **Hygiene and missing gates.** Prettier is an unused devDependency with 302 unformatted files and no gate; the spec's coverage floor (80%) and bundle-size gate (<10 kB) were never scheduled; pnpm ci:check asserts only 2 of the 4 CI jobs, so a red audit job passes local ci:check.
5. **Adoption surface.** No rendered API reference; one real guide, unlinked from README; no CONTRIBUTING, CoC or issue/PR templates; no migration guide from Python smolagents (30,661 stars); no comparison page; npm homepage empty; 0 stars; 29 downloads/week; the docs site publishes the internal context pack rather than a user manual.
6. **Owner decisions.** Publishing 0.2.0 and its scope, the npm token, first-publish versions of the two new packages, plugin-host ship-vs-hold, the ws override under the supply-chain decision, and the docs/spec edits.

**Count:** 8 P0 items, 14 P1 items, 13 P2 items, 19 P3 items (10 adoption, 9 capability), and 16 owner approvals (section 10). Every item names its evidence, the fix, an effort band (XS under an hour, S up to a day, M 2-5 days, L 1-3 weeks), and the council's ruling.

**What finished will look like:** 0.2.0 on the registry with an honest changelog and release note; a green local gate and green CI on that exact sha; a handoff entry that records the publish; the context pack no longer contradicting the tree; an API reference, four to six task guides and a migration page reachable from the README; CONTRIBUTING and templates in place; and the documented residuals written down instead of implied.

---

## 2. Method and what was verified

Five read-only audits ran in parallel against HEAD, each with its own scope: A plans/specs/tasks/decisions traceability; B release, registry, CI, branches and publish procedure; C code, features, security and tests against the design; D context-pack truth, docs, guides and site; E competitor parity and adoption readiness. Their reports are consolidated here without dropping a finding; overlaps are merged and attributed.

The lead additionally ran, on 2026-12-04:

| check | result |
|---|---|
| git status --porcelain | four untracked directories: .claude/, packages/core/.claude/, packages/exec-remote/.claude/, reports/ |
| pnpm audit --prod | exit 1: one high advisory, ws >=8.0.0 <8.23.0, path exec-pyodide > pyodide > ws; lockfile ws 8.22.0 |
| pnpm ci:check | exit 0, prints "OK: 2 jobs"; ci.yml defines four jobs (gate, runtime-matrix, windows, audit) |
| npx changeset status --verbose | exit 0: minor to 0.2.0 for core, exec-pyodide, exec-quickjs, models, models-gateway, react, react-ui, retrieval, tools, smolagents-ts; patch for cli 0.1.2, exec-remote 0.1.1, mcp 0.1.1 |
| npm view on 13 names | ten at 0.1.0, cli 0.1.1; @smolagents-ts/retrieval and @smolagents-ts/models-gateway are absent (E404) |
| npm whoami | no authenticated user (ENEEDAUTH) |
| gh repo view, releases, run list | public repo, Apache-2.0, no homepage, no topics, discussions off, 0 stars; releases smolagents-ts@0.1.0 and @smolagents-ts/cli@0.1.1 only; CI, context and Pages green on 9e17751 on 2026-11-28 |
| Pyodide integration test | "captures stdout" fails 3/3 at the default 5 s; first execute measured 13,149 ms and passes with --testTimeout=60000 |
| example-vite-app test | failed once inside the full gate under load; passed in isolation (3/3) |
| pnpm gate | ran in full; stopped at the test stage (exit 1) because of the two items above, so build, publint, attw, pack-smoke and site:build were not reached locally |
| python scripts/validate_context.py --root . | exit 0; 0 errors, 26 raw warnings (12 baselined; 6 freshness, 6 duplicate facts), 9 template placeholders still to adapt |
| python scripts/selftest.py and rotate.py --check | OK (33 tests) and clean |

**Limits of this review:** no live provider, E2B, Docker, browser, Bun or Deno run; the npm publish path, 2FA and release creation were not exercised (no token); the full local gate was not completed because it is red at the test stage; test counts quoted in docs were not re-measured; competitor claims are vendor-declared. Where a claim below depends on one of these, it says so.

---

## 3. P0 — release blockers (all but the owner's yes are small)

| ID | What remains | Evidence | Fix | Effort | Council |
|---|---|---|---|---|---|
| R-01 | The CI audit job is red now: ws advisory | pnpm audit --prod exits 1; GHSA-37g9-w4hg-h9qr, ws >=8.0.0 <8.23.0, path exec-pyodide > pyodide > ws, lockfile ws 8.22.0; ci.yml:103 runs this command; last green CI 2026-11-28 predates the advisory | Add a workspace override ws >=8.23.1 (a newer pyodide still declares ^8.5.0); if decision 0017's release-age quarantine withholds it, add a reviewed minimumReleaseAgeExclude entry and the matching check-ci exemption; frozen install; audit 0; green CI on the release sha | S | Fix now — single fix |
| R-02 | 0.2.0 was never cut | npm 0.1.0 / cli 0.1.1; retrieval and models-gateway E404; 7 pending changesets; changeset status gives 10 names at 0.2.0 and the three patches; no 0.2.0 tag or GitHub release | Run a 0.2.0 pass of the release procedure: version, changelog review, gate, commit, push, green CI on the sha, publish, tags, GitHub release, consumer verification; add the release task row and handoff entry | S-M | Owner yes, then one procedure |
| R-03 | Two public changes have no changeset | Plugin host plus built-in monitor in core (479 lines, exported at core/src/index.ts:67; decision 0039:31 says the contract is provisional until the 2026-12-15 proof) and the Gemini parametersJsonSchema/pricing fixes (bd2bce2, 3e53919) are in main but in no .changeset file | Add changesets for them (core and models), or record a dated hold in the release note; do not let 0.2.0 ship them silently | S | Fix now — single |
| R-04 | The clean-tree precondition fails | git status shows 4 untracked directories (40 files); .gitignore:45 anchors .claude/handoffs/ to the root so nested package .claude dirs are unignored; reports/ has no rule | Ignore or remove the four directories; decide reports/ policy; require an empty status before release:version | S | Fix now — single |
| R-05 | The local gate is red | Pyodide executor.integration "captures stdout" times out at 5 s by default; 3/3 runs; 13,149 ms first execute with a 60 s timeout passes; example-vite-app flaked once under parallel load | Raise that test's timeout or warm the runtime in beforeAll; rerun the full gate to green before the release commit; treat 0030's gate as local green plus CI green on the same sha | S | Fix now — single, then gate |
| R-06 | The publish runbook is 0.1.0-specific | publish-0.1.0.md hardcodes eleven names and 0.1.0 expectations (lines 1, 3-4, 42, 58, 64-69, 76-86, 141, 172-187, 194-202); release-guide Part C is a pointer only; its branch table omits models-gateway, the Pyodide worker, the plugin host and the tool-output fix | Write the 0.2.0 pass: 13 names, the two first publishes, version substitutions, step-8 expectations, an authored release note before publish (0030 item 6), the branch table | M | Fix now — combination |
| R-07 | First-publish versions of the new packages are undecided | models-gateway and retrieval are 0.1.0 manifests outside the fixed group, each with a minor changeset, so both would debut at 0.2.0; that choice becomes immutable at publish | Owner: debut at 0.2.0 with the line, or reset both manifests to 0.0.0 before versioning so they debut at 0.1.0 | S | Owner call |
| R-08 | ci:check does not guard the audit or windows job | pnpm ci:check prints "OK: 2 jobs" while ci.yml has four; check-ci.mjs:23-31 asserts only gate and runtime-matrix | Assert all four jobs and their key steps and count them from the workflow, so a red audit cannot pass locally | S | Fix now — single |

---

## 4. P1 — context-pack and release-record truth (must be right before "finished" is claimed)

| ID | What remains | Evidence | Fix | Effort | Council |
|---|---|---|---|---|---|
| D-01 | The handoff is stale and was edited in the past | Newest entry 2026-11-12; no entry for the 0.1.0 publish (2026-11-13), cli 0.1.1, the HF Space, the react-ui fix or the 2026-11-28 CI/pack fix; commit 9e17751 rewrote "Artifacts" links inside past entries (docs/03:89,105) against the append-only rule; done T-14 still sits inline in docs/04 | Append two entries from the template (publish record; 11-28 fix); revert the past-entry edits and repair dead links through a new entry; rotate T-14; close or supersede the 0.1.0 readiness plan | S | Fix now — multi-step, one writer |
| D-02 | docs/01-project.md contradicts shipped reality in five places, and G1-G7 have no recorded status | exec-pyodide is called a non-goal (:62-63) yet listed (:118) and shipped; S6 is in_progress (:144) while the same note says 0.1.0 is cut (:153-155) and T-14 is done; "T-16 and T-18 waiting on the owner" (:170) though both were decided 2026-10-25; the package table lists 10 of 13 (facade, retrieval, models-gateway missing); the revision log stops 2026-10-16 although 390544e changed the spec (the retrieval exception) | Owner-authorized edit: scope-out wording, S6 done, decided sentences, 13 packages, a revision-10 row, and a G1-G7 status table with evidence | S-M | Owner authorizes spec edits; then one pass |
| D-03 | The task board has no next work | docs/04 Now holds T-14 (done) and T-70 (blocked) only; the file's own rotation rule says done rows move out; no 0.2.0, docs or adoption row; bottom prose restates statuses outside the table | Rotate T-14; add a 0.2.0 cut row, a docs-truth row and an adoption row with real evidence cells; keep only Now and Blocked inline | S | Fix now |
| D-04 | Environment facts are stale (a repeat finding) | docs/02 says 19.4 GB free (measured 62.3 GB); ESLint 10.12.0 (lockfile 10.14.0); the toolchain table has no Last verified column; the verification log ends 2026-10-31; the validator raises six freshness warnings (51 days) | Re-run the How-to-verify list, update values and both dates, append a verification row | S | Fix now |
| D-05 | Plan statuses are stale or use non-vocabulary values | 0.1.0 readiness plan still in_progress after the publish; phase-1 plan says "Status: active" (not a schema value) while its body says closed; open-decisions plan in_progress though "the register is closed"; review-fixes plan in_progress though T-58-T-66 are done and T-65's deliverable was to close it; 15 of 29 plans carry no Status; 6 use active or complete | Close the four plans, add Status with schema values to the rest, or record one decision that S0-S6 subplans are historical records | S | Fix now |
| D-06 | Decision checkboxes and overdue conditions were never closed | 0027's D-01 sub-choice says "owner confirmation is still outstanding" but is implemented (ChildStopReason budget); 0030's follow-ups are unticked though done; 0019's checkbox is superseded by 0038; 0005's React-version-line decision is still owner-open; 0002's "before 2026-11-12 write ten Contract blocks or re-run" is overdue | Tick what landed; supersede 0019's line; put 0005 and 0002 on the owner list with a recorded resolution | XS-S | Owner for 0005 and 0002; docs otherwise |
| D-07 | context-pack.json is stale, write-only metadata | components lists 5 (core, exec-quickjs, models, react, tools) against 14 AGENTS rows; modules is empty while the router points at a modules/ directory that does not exist; only scripts/adopt.py writes it; no validator check reads it | Refresh to the 14 components (or rename the field to components_at_adoption), fix the modules claim, add a validator check that compares it with the AGENTS table | S | Owner semantics; then single fix |
| D-08 | The frozen-surface statement contradicts the file it protects | AGENTS.md:69 says docs/attribution.md is kept verbatim and never regenerated; attribution.md:3-7 declares its mutability live and it changed four times after adoption | Owner picks: live map (fix the AGENTS wording) or verbatim (revert the record); update both texts | XS | Owner |
| D-09 | Scoped AGENTS expected sizes are stale | core AGENTS says 63 files/681 tests (72 test files on disk); models says 17 files (20); docs-site says 25 tests (26) | Re-measure and paste the counts, or replace exact numbers with the command and "expect exit 0" | XS | Fix now |
| D-10 | The memory loop is silent | docs/05 registry has 71 entries ending 2026-10-21; no lesson for decisions 0039, 0040, 0041, the 2026-10-31 review findings or the 11-28 pack fix | Write one or two real lessons (root-anchored ignore rules; gate expectations vs CI) and update the registry | S | Fix now |
| D-11 | reports/ is untracked and the validator has blind spots | git status shows reports/ (about 20 scratch files incl. the HF blog draft and upstream comment drafts); the validator scans it; there is no check for context-pack vs AGENTS, the modules path, docs/02's schema, scoped expected counts, handoff milestone coverage or task-board next-work | Decide reports/ (ignore it, or move durable drafts into docs/reports); add the six checks; record that a green validator is necessary, not sufficient | S-M | Combination |
| D-12 | README and the research records tell half-truths | main README documents multimodal, retrieval and gateway that npm 0.1.0 cannot install; the Documentation section never links docs/guides; the competitor study's baseline DS-05 and register still say "unpublished"; the apply-plan rows still say T-41 in progress and T-42 not opened though the plan's own close says otherwise | Update README Status and links with 0.2.0; append a dated correction note to the stale research records (history is pinned, not rewritten) | S | Fix with or after the release |
| D-13 | Some task evidence cites an uncommitted tree | T-58-T-66 evidence says "pnpm gate exit 0, 1396 tests; uncommitted tree" and never cites commit 18d9c03 that landed the work | Amend the evidence cells to cite the commit (the task file is live, not history) | XS | Fix now |
| D-14 | The v2 deprecation policy owed to T-56 was dropped | The open-decisions plan and the T-56 row say the policy is owed; no policy file exists and the multimodal plan never mentions it, yet 0.2.0 makes model adapter version 2 public | Write one page: adapter v1 to v2 window, what a v3 will promise, and link it from the models README and the release note | S | Fix before the release note |

---

## 5. P2 — verification, security and hygiene

| ID | What remains | Evidence | Fix | Effort | Council |
|---|---|---|---|---|---|
| Q-01 | Prettier is unused and un-gated | 302 files reformat under the installed Prettier; only a devDependency; no config; no gate or CI stage | Add .prettierrc plus format and format:check scripts and a gate stage, then one formatting commit; or remove the dependency and record that no formatter is used | S | Survived — add the gate |
| Q-02 | The coverage floor was never scheduled | Design section 12, gate 8 wants 80%; the validation report records it MISSING; no provider or gate stage | Add v8 coverage with a measured, ratcheting threshold (start from the real number, target 80% on core), a gate stage and CI reporting | M | Downgraded — threshold now, no blanket promise |
| Q-03 | The bundle-size gate was never scheduled | Design risk row targets <10 kB min+gzip excluding zod; no size tooling anywhere | Add size-limit or an esbuild-metafile check for core and the facade; record the number in the README | S | Survived |
| Q-04 | Browser execution is claimed but never exercised | README:9-12,209-219 and G1 claim Node and browser; the gate has jsdom only, no browser runner; site:build compiles the Vite app but does not run it | Decide: add a Playwright or Vitest browser job (L, owner budget), or demote the sentence to "compiled and manually verified in examples/vite-app; browser CI is a runbook claim" (0041 item 7 has the same wording problem) | S or L | Split — wording now, runner in 0.3 with budget |
| Q-05 | Live-backend evidence is thin | E2B never ran live (T-70 blocked on the key); the Docker live suite is opt-in and cgroup-v1 only; multimodal live evidence is one Gemini run and withAttachments never ran live | Keep T-70 blocked or supply the key; word the 0.2.0 release note honestly; decide whether one live media call is a release requirement | S-M | Owner decision plus wording |
| Q-06 | SSRF through DNS rebinding in the default visit_webpage | The guard checks the URL and literal hosts, not the resolved address; tests cover literal private IPs and redirects; a public name resolving to 169.254.169.254 passes | Resolve once, reject private, link-local and metadata ranges, pin the resolved address and re-check every redirect hop; add tests; document egress guidance | M | Survived — security |
| Q-07 | Hosted tools bypass approval and hooks | approval.ts:136-137; the provider runs the tool, so withApproval cannot protect a hosted tool's side effects; decision 0039 item 2 acknowledges the seam | Add a declaration-time gate that refuses a side-effecting hosted tool unless explicitly allowed, or state the limitation loudly; test the refusal | M | Survived — gate plus docs |
| Q-08 | Guardrails read text only; the retrieval warning is missing | Media is untrusted input and pixels are invisible to guardrails (0034:56, README:201-207); the retrieval plan promised the README says passages are data, but the README only labels reference material | Add the injection warning to the retrieval README and one sentence to the guides | XS | Fix now |
| Q-09 | A CLI limitation lives only in runtime output | interactive.ts:67 says tools loaded from an HF Space are unsupported; no README or decision mentions it | Document it under known limits in the CLI README | XS | Fix now |
| Q-10 | Pyodide interrupt and worker claims | In-process has no CPU interrupt (documented); PyodideWorkerExecutor's browser half has no test; 0041 item 7 | Keep the wording "runbook claim" until a browser runner exists; fold the worker browser test into Q-04 | XS | Wording now |
| Q-11 | The Docker base digest has no refresh or scan path | The digest is pinned and the container hardened, but nothing refreshes it; the pnpm quarantine covers npm only | Add a quarterly digest-refresh and scan row to the exec-remote runbook, or record the residual | S | Downgraded — record the cadence |
| Q-12 | A design/code mismatch is frozen into history | Design section 6.1 builds CodeAgent with no executor; the implementation requires one; G2's "QuickJS default" holds only through the README and CLI defaults | Append an erratum block to the design record (append-only) or record a decision; do not rewrite pinned history | XS | Fix now |
| Q-13 | Branch and repository hygiene | Stale local fix/ci-models-gateway-typecheck equals main and is not on origin; 5 local branches remain; main is unprotected (gh returns 404, no required checks); the repo has no homepage, no topics and discussions off | Delete the stale branch; owner turns on protection and fills the metadata; record both in the handoff | XS plus owner | Owner for repo settings; single fix for the branch |

---

## 6. P3 — adoption surface and the competitive gap

The competitor study's own conclusion is that breadth is a race this project cannot win (0018). The adoption gap is therefore not "more features" but "make the existing differentiation installable, legible, provable and discoverable": a browser-native, code-as-action runtime with durable runs and one type contract across four runtimes. The table is ordered by expected return.

| ID | What remains | Evidence | Fix | Effort | Council |
|---|---|---|---|---|---|
| A-01 | No rendered API reference | The docs site publishes docs/** and the example build; package READMEs are npm-only; no typedoc anywhere | Generate an API reference from the exported types, publish it, link it from every package README and the site | M | Survived — adoption blocker |
| A-02 | Guides are thin and unlinked | docs/guides is a README, a template and one real guide; AGENTS promises one task per guide; the root README never links the directory | Add four high-value guides now (first agent; browser and QuickJS; durable run and resume; MCP client), each with a tested example, and link them from README | M | Survived — four, not ten |
| A-03 | The docs site is the internal pack, not user docs | 246 rendered pages match docs/**; research and handoffs are published; a competitor check found /docs/index.html 404 | Split the site into user docs (getting started, guides, API, migration) and a project-record section; fix navigation; keep the Pages gate | M-L | Survived, after the API reference |
| A-04 | No migration guide from Python smolagents | Upstream Python smolagents has 30,661 stars and is active; no migration content exists in this repo | Write a task-oriented migration page: class and step mapping, errors, code-as-action, executor choice, the deliberate divergences; announce it upstream | M | Survived — highest-return content |
| A-05 | Community baseline missing | No CONTRIBUTING, CODE_OF_CONDUCT, issue or PR templates; discussions off; 0 stars, one author | Add the files, enable discussions, seed three to five good-first issues | S | Survived |
| A-06 | Framework quickstarts absent | 0012 defers a Next app; no Next, Hono or Svelte quickstart; Bun and Deno appear only in CI smoke | Add a Next.js and a Hono quickstart (small), and document Bun and Deno from CI evidence | S-M | Downgraded — Next.js only now |
| A-07 | No comparison or benchmark page | README, spec and guides contain no benchmark claim; competitor claims are untested | Publish an honest comparison matrix plus a reproducible demo script; state explicitly what is not claimed instead of buying a benchmark | M | Downgraded — demo plus honest matrix |
| A-08 | Release cadence and provenance | Manual publish only; no release workflow; no npm provenance; cli 0.1.1 was the only post-release patch | Decide trusted publishing or provenance; add a release checklist job that does not auto-publish; keep the owner's manual publish | S-M | Suspended — owner decision |
| A-09 | No adoption metrics or announcement | The HF blog draft sits in reports/; demo and Space are live; 29 downloads/week, 0 stars | Record a baseline (downloads, stars, issues, docs visits), publish the blog draft and the 0.2.0 announcement with the migration guide | S | Survived — after the publish |
| A-10 | Package pages under-sell the release | The status paragraph is accurate for 0.1.0 but the new packages have no install lines and no docs links; npm READMEs are basic | Refresh the root and package READMEs with 0.2.0 install lines, API and docs links; verify npm rendering after publish | S | Fix with the release |

**Capability gaps that are deliberately deferred (council: do not schedule now).** Each keeps a reopening trigger, so this is a decision, not an omission.

| ID | Capability | Why deferred | Reopening trigger |
|---|---|---|---|
| C-01 | Long-term memory over the RunStore seam | Not table stakes for first adoption; Mastra and Deep Agents lead here | A user asks, or the first retention feature is requested |
| C-02 | First-party tool breadth (3 built-ins today) | Breadth is the unwinnable race; composition is the answer | A user cannot compose a needed tool |
| C-03 | Eval depth (datasets, scorers, experiments) | scoreRun plus transcript expectations cover the primitive; platforms are a product | A team asks for an eval workflow |
| C-04 | AG-UI bridge over the typed event stream | Cheap interop, but it reopens decision 0018 | Owner decision, after the adoption test |
| C-05 | Workspace and shell sandbox | Refused by 0018; the market moved (OpenAI Sandbox agents, eve 1.0), but no user exists to serve | First product request, or a partnership that needs it |
| C-06 | MCP server authoring, A2A, streaming UI transport, generative UI, dev UI | Refused by 0018 and 0022; each is a different product | A written owner reversal with a user attached |
| C-07 | exec-node-vm | Named in the design but never scheduled; no plan, task or decision | Owner decides adopt or record refusal |
| C-08 | Vision-v2 example; Hub client | Hub is a declared non-goal; the v2 example has no plan | A request tied to a tutorial |
| C-09 | Postgres or remote RunStore and time travel | The file store is the deliberate first seam; a store ecosystem is a platform | A durable-run user outgrows the file store |

## 7. Deliberate non-goals — not defects, do not schedule

Decisions 0018, 0022 and 0025 refuse these, and the council did not overturn them. Listed so nobody mistakes them for omissions: a dev UI/Studio; streaming UI transport; voice; A2A; MCP server authoring; a workspace or shell sandbox; a graph engine; a job queue; a blackboard; a handoff primitive; a Hub client; TypeScript-to-Python translation. The reopening trigger for all of them is a written owner reversal with a user attached, not a competitor announcement.

---

## 8. Council ruling (qiyas-council, Mode C)

### 8.1 The question put to the council

"Given that the code is complete and the release is not, what is the smallest set of moves that makes this package finished and able to compete, and what must be abandoned so that set actually lands?"

The council was given the evidence in sections 1-6 and nothing else. It was asked for a verdict, not a list.

### 8.2 The qiyas card

- **Al-Asl (the established case):** a mature open-source library that is finished in the only sense that matters: a stranger can install the current release, read how to use it, see the claim verified in CI on the release sha, and find the project's known limits.

- **Al-Far' (this project):** a technically complete port whose newest release is two feature sets old, whose verification story is local-and-uneven, and whose front door is a 246-page internal context pack.

- **Al-Illa (the effective cause of the difference):** the project has been optimising for a correctness standard it already met (code, seams, decisions, validator) and has not applied that same standard to the three surfaces that decide whether a package is finished: the registry artifact, the verification claim on the release revision, and the adopter's path. The cause is not missing code; it is that "done" has been defined internally, by the pack, rather than externally, by a person who arrives at npm.

- **Tanqih al-Manat (what the cause reduces to):** if external done is the goal, then every finding that cannot change a stranger's first hour is secondary, and every finding that can is P0/P1. That reorders the list: docs truth outranks memory lessons, API reference outranks more tests, release outranks everything.

- **Conditions (shurut):** (1) the release sha must be green in CI and locally; (2) the release note must not claim what was not exercised; (3) the truth surfaces must describe the release that exists, not the one planned; (4) the owner's irreversible decisions must be taken before, not after, the publish.

### 8.3 Roles and their fatal flaws

- **Expert (domain):** the differentiation is real and rare — code-as-action in a QuickJS isolate with durable runs and one type contract across four runtimes is not a me-too architecture. Fatal flaw: the expert treats the architecture as the product and would spend another quarter on seams that no user has touched.
- **Engineer:** the gate, the two flaky tests, the missing gates and the red audit are the honest priority; shipping a release whose CI is red is malpractice. Fatal flaw: the engineer would hold the release for coverage and a browser matrix, converting a one-week cut into a one-quarter cut with no adopter gained.
- **Devil's Advocate:** the package may not need to exist publicly at all; 29 downloads a week and zero external issues are evidence that the market has not asked, and more polish cannot manufacture demand. Fatal flaw: the advocate's conclusion (archive it or keep it internal) is unfalsifiable in the current data and would destroy an asset that could be proven with one release and one announcement.
- **Naive User:** arrived from the README expecting to install multimodal input and retrieval; npm gave 0.1.0 without them; the docs site showed design records and handoffs; there was no getting-started path in ten minutes. Fatal flaw: the user generalises from one failed install and cannot see that the fix is a publish plus four pages.
- **Silent Maestro:** observes that every role is arguing about a different project — the expert about the architecture, the engineer about the gate, the advocate about the market, the user about the front door — and that the release is the single move that lets all four be tested at once.

Dynamic roles added by the council: **Release Manager** (the cut is a procedure, not a decision), **Security Engineer** (the two residuals are real but not exploitable by default in the documented deployment), **OSS Growth** (a port with no migration path wastes its only unfair advantage: 30,661 upstream stars), **Sceptical Buyer** (would pay for durable runs only after seeing one production story).

### 8.4 Objections that survived cross-examination

- **Naqd (defect):** "Not ready" is usually said of code; here the code is ready and the release is not. The objection stands: the project's own definition of done (0030: green CI on the release sha, release-note scope) cannot be satisfied by the current tree until R-01 and R-04 are fixed. **No release this week without them.**
- **Farq (distinction):** "Just publish, then fix docs" fails the qiyas because the established case has the install and the docs in the same act. A release whose front page still documents three uninstallable features is the same failure in a new place. **Publish and minimal docs truth are one move, not two.**
- **Non-causation:** the absence of stars is not caused by the absence of features. It is caused by no release since 2026-11-13, no announcement, no migration path and no discoverable repo metadata. More features would not move it; the four adoption moves in P3 are the candidate causes.
- **Fasad al-I'tibar (invalid premise):** "compete with all other packages" is the invalid premise. The competitor study itself says breadth is unwinnable and 0018 refuses the platforms that would be needed. The valid goal is to be the best browser-native, code-as-action TypeScript runtime and to be legible to the Python smolagents audience; parity is required only at table stakes (docs, install, license, community files).
- **Tahqiq al-Manat (verifying the cause):** before investing in docs, the council checked whether adoption failure is a docs failure or a distribution failure. Evidence: the demo and Space are live, the site is live, the README is accurate for 0.1.0, and still 29 downloads a week with 0 stars. That points to distribution and timing, not to a broken product. Therefore docs are necessary but not sufficient; the announcement and the migration path carry the causal weight.
- **Second-order:** publishing 0.2.0 with the plugin host before the 2026-12-15 contract proof creates a public contract the project may want to change in January. The council's answer: ship it, but mark the plugin host experimental in the release note and keep decision 0039's provisional clause; a patch re-version is cheaper than a delayed release, and the changeset is the record.

### 8.5 What must fall

1. **The framing "0.2.0 is the multimodal release" falls.** 0.2.0 becomes "the release that makes the project real": everything pending ships at once, multimodal is one line in the note.
2. **"Compete with all competitors" falls**, replaced by "own the browser-native code-agent niche; reach table stakes everywhere else".
3. **The habit of deferring the pack's own truth falls.** The pack was built to prevent exactly this drift; the drift won because the update triggers were treated as aftercare.
4. **Prettier, coverage and bundle size stop being "later"**: they are small, they are visible to contributors, and they are part of table stakes.
5. **Long-term memory, tool breadth, evals, AG-UI, workspace sandbox are suspended, not scheduled.** The council refused to let them sit in a backlog that implies commitment.

### 8.6 Maestro verdict table

| move | verdict | ruling |
|---|---|---|
| R-01 ws override and green audit | **Survived** | Do it first; it is the only finding that makes CI red today. |
| R-02 cut and publish 0.2.0 | **Survived** | Do it this month; it is the only move that tests the market. |
| R-03 missing changesets | **Survived** | Two changesets or a recorded hold; no silent ship. |
| R-04 clean tree and ignore rules | **Survived** | Cheap, and it is the release procedure's own precondition. |
| R-05 gate timeout fix | **Survived** | Fix the test, not the claim; green local gate before versioning. |
| R-06 0.2.0 runbook and release note | **Survived** | The publish must be repeatable by one person from the document. |
| R-07 first-publish versions | **Downgraded (owner call)** | Either answer is defensible; decide before versioning, record in the note. |
| R-08 ci:check four jobs | **Survived** | Small guard that prevents the next silent red. |
| D-01 handoff entries and append-only repair | **Survived** | The publish record is the pack's memory; a missing entry is how the drift started. |
| D-02 docs/01 contradictions | **Survived** | The spec must describe the shipped project; do not rewrite history, append truth. |
| D-03 task board next work | **Survived** | A task file with no next work is a stopped project pretending to be paused. |
| D-04 docs/02 refresh | **Downgraded** | One hour once per release, not continuous. |
| D-05 plan statuses | **Downgraded** | Close the four that are done; give the rest a status or declare them historical. |
| D-06 decision checkboxes | **Downgraded** | Tick what landed; only 0005 and 0002 need the owner. |
| D-07 context-pack.json | **Downgraded** | Metadata with no reader is dead weight; refresh it or declare it an adoption record, and add the check. |
| D-08 attribution semantics | **Suspended (owner)** | Either reading works; the contradiction does not. |
| D-09 scoped counts | **Downgraded** | Replace brittle counts with commands. |
| D-10 memory lessons | **Downgraded** | Two lessons, not a programme. |
| D-11 reports/ and validator blind spots | **Survived (split)** | Decide the directory; add the six checks that would have caught this review's findings. |
| D-12 README and research truth | **Survived** | Fix with the release; append corrections to pinned records. |
| D-13 task evidence commits | **Downgraded** | One table edit. |
| D-14 v2 deprecation policy | **Survived** | A public version constant without a deprecation promise is a trap. |
| Q-01 Prettier | **Survived** | Add the gate; it is a contributor signal. |
| Q-02 coverage floor | **Downgraded** | Measure and ratchet; do not promise 80% now. |
| Q-03 bundle-size gate | **Survived** | The <10 kB claim is a differentiator only if measured. |
| Q-04 browser claim | **Split** | Demote the sentence now; the runner is a 0.3 budget item. |
| Q-05 live-backend evidence | **Downgraded (owner)** | Word the note honestly; the key is the owner's. |
| Q-06 SSRF DNS rebinding | **Survived** | Real, fixable in a day, and the default tool is web-facing. |
| Q-07 hosted-tool approval | **Survived (gate plus docs)** | A declaration-time refusal is enough; the seam cannot be closed fully. |
| Q-08 guardrails and retrieval warning | **Survived** | Cheap, and it is the documented trust story. |
| Q-09 CLI limitation | **Downgraded** | One paragraph. |
| Q-10 Pyodide claims | **Downgraded** | Wording only. |
| Q-11 Docker digest refresh | **Downgraded** | Record a cadence, not a service. |
| Q-12 design erratum | **Downgraded** | Append one block. |
| Q-13 branch and repo hygiene | **Survived (owner settings)** | Delete the branch; protection and metadata are the owner's. |
| A-01 API reference | **Survived** | Table stakes; without it the packages are unreadable to a new user. |
| A-02 four guides | **Survived (scope cut)** | Four, not ten. |
| A-03 docs site split | **Survived, sequenced** | After the API reference; the internal pack stays published as the record. |
| A-04 migration guide | **Survived** | Highest-return content the project can produce. |
| A-05 community files | **Survived** | Cheap, expected, and missing. |
| A-06 quickstarts | **Downgraded** | Next.js only now; Hono later. |
| A-07 comparison page | **Downgraded to demo plus matrix** | Do not buy a benchmark; state what is not claimed. |
| A-08 release provenance | **Suspended (owner)** | Manual publish is fine for now; decide provenance later. |
| A-09 announcement and metrics | **Survived** | The release without an announcement leaves the causal question untested. |
| A-10 package pages | **Survived** | Refresh with the release. |
| C-01..C-09 capability gaps | **Suspended** | Keep the triggers; do not schedule. |

### 8.7 Step Zero — the falsification test

The council's recommendation is falsified if, within 45 days of the 0.2.0 publish plus the migration guide and the announcement, none of these moves in a stable direction: weekly npm downloads of the facade at least tripled (29 to roughly 100), at least five new external stars a week, at least one issue or PR from someone who is not the owner, and at least one person completing the getting-started guide without asking a question. If the numbers stay flat after two releases and the four adoption moves, then the thesis "good code plus a real release makes this package adoptable" is false, and the correct response is not more features but a repositioning decision (owner): either target the Python smolagents audience with migration-first content and a compatibility layer, or use the runtime internally and stop presenting it as a public product.

The test must be run on the published artifact, not the branch: a green branch tests the code, a published release plus a public announcement tests the market.

### 8.8 The recommended solution — one verdict, four tracks, sequenced

This is not one fix. The council refuses a single-cause solution because the evidence shows three independent failures (release, verification truth, adoption surface) plus a set of owner decisions. It is a combination of four tracks, with R-01 and R-04 as the only strict prerequisites:

- **Track A — make it real (P0, about a week):** R-01, R-04, R-05, R-08, R-03, R-06, then owner yes and R-02. Exit: 0.2.0 on npm, green CI on the release sha, handoff entry, release note.
- **Track B — make it true (P1 plus Q-08/Q-09/Q-12, about two weeks):** D-01 to D-14, plus the small P2 wording and hygiene items. Exit: no known statement in the pack contradicts the tree; the validator has the missing checks.
- **Track C — make it legible (P3 adoption, three to four weeks, parallel):** A-01, A-02, A-04, A-05, A-10, then A-03, A-09 and A-06/A-07 as budget allows. Exit: a stranger can go from npm to a working agent, to a migration path, to an API reference without leaving the docs.
- **Track D — make it durable (P2 security and gates, after C starts):** Q-06, Q-07, Q-01, Q-03, Q-02 measurement, Q-11 record. Exit: the security residuals are closed or written down; formatting and size are gated; coverage is measured and ratcheting.

Council's decision rule for sequencing: **do not start Track C item A-01 before the 0.2.0 publish**, because publishing changes what the docs must say; do not hold the publish for Track D, because the residuals are not exploitable by the documented deployment and are disclosed instead.

### 8.9 Continue and kill metrics for the plan itself

- **Continue** if: 0.2.0 is live within two weeks of the owner's yes; the local gate is green on the release commit; Track B closes within a month of the release; A-01/A-02/A-04 are live within six weeks; and the Step Zero metrics move within 45 days.
- **Kill or re-scope** if: two consecutive weeks pass without the audit fix and the release (the project is then not operating, and a new plan will not help); or Track B is still open after a month (the pack's discipline is broken and needs a structural fix, not another report); or the Step Zero metrics stay flat after the adoption moves (the market thesis is falsified; stop adding scope and take the owner's repositioning decision).

### 8.10 Residual risks the council could not remove

1. The release is irreversible in its version numbers; a bad 0.2.0 can only be followed by 0.2.1, and the ws override may be refused by the supply-chain posture, forcing an exception the project would rather not take.
2. Only the owner can release and only the owner has the accounts; every schedule above assumes the owner is available within the week.
3. The plugin-host contract proof lands 2026-12-15, after the likely publish; the experimental label and 0039's provisional clause are the mitigation, not a guarantee.
4. The docs the council recommends are an investment without proven return; the Step Zero test is the exit, and it must be run honestly.
5. Competitors keep moving (AG-UI, sandbox agents, memory). The council's position is that none of those moves has a user waiting on this project, so chasing them now converts a niche asset into a lagging platform.

---

## 9. Proposed execution order (owner confirms the release first)

| when | work | exit condition |
|---|---|---|
| Days 1-2 | R-01, R-04, R-05, R-08, R-03 (and R-07 decision) | pnpm audit --prod clean; empty git status; full local gate green; ci:check reports four jobs |
| Day 3 | R-06 runbook pass plus the release note; T-14 rotation and the 0.2.0 task row | one person can follow the runbook; note scope line written |
| Days 4-5 | Owner yes; version and changelog; commit and push; CI green on the sha; publish; tags and GitHub release; consumer verification | 0.2.0 visible on npm; CI green; handoff entry D-01 written |
| Week 2 | R-02 leftovers plus D-02..D-14, D-12 README, Q-08, Q-09, Q-12 | validator clean of new warnings; README and spec describe the release |
| Weeks 2-4 | A-10, A-01, A-02, A-04, A-05 (Track C) | API reference and four guides linked from README; migration page live; CONTRIBUTING and templates present |
| Weeks 3-5 | Q-01, Q-03, Q-06, Q-07, Q-02 measurement, Q-11 record, Q-13 cleanup | formatter and size gates in CI; SSRF tests; coverage number recorded |
| Week 6+ | A-03 site split, A-09 announcement and metrics, A-06 next quickstart, A-07 demo/matrix | announcement published; baseline metrics recorded; first Step Zero reading |

---

## 10. Owner approvals — at the end, in the order they gate work

| # | decision | why it blocks | recommend |
|---|---|---|---|
| O-01 | Approve cutting 0.2.0 and the release-note scope line (everything pending ships; plugin host marked experimental; no live-claim inflation) | The publish cannot start without an explicit yes; 0030 requires the scope written before publish | Approve this week; it is the only move that tests the market |
| O-02 | Supply the npm credential (granular token or trusted publishing) | No authenticated npm user on this machine; publish is manual | Granular token scoped to the 13 names, 2FA on, rotated after release |
| O-03 | First-publish version for models-gateway and retrieval | Both would debut at 0.2.0 by manifest arithmetic; immutable after publish | Debut at 0.2.0 with the line, unless the first public line matters more than uniformity |
| O-04 | Plugin host: ship now or hold past 2026-12-15 | 0039's proof gate is later than the release; the code is already exported | Ship with the experimental label and keep the changeset |
| O-05 | ws override ws >=8.23.1 and, if needed, a release-age exclusion | 0017's quarantine may withhold the patched version; the audit job is red until it is taken | Approve the override now; record the exception in the decision |
| O-06 | Policy for .claude/ directories and reports/: ignore locally or track | Clean tree is a release precondition; 40 files are currently invisible to git | Ignore .claude everywhere; keep durable drafts only in docs/reports and delete the rest |
| O-07 | Authorise the docs/01 spec edits: S6 done, exec-pyodide in scope (or recorded exclusion), decided T-16/T-18, 13-package table, revision row, G1-G7 status table | The spec currently states the opposite of the shipped project | Approve; the edit is one pass and preserves history by appending |
| O-08 | Attribution semantics: live map or verbatim frozen file | AGENTS and the file disagree; one must change | Keep it live and fix the AGENTS sentence; the file is more useful alive |
| O-09 | context-pack.json: refresh to 14 components or declare it an adoption record; add the missing validator checks | The metadata currently misdescribes the tree and nothing reads it | Refresh and add the checks; a write-only file rots |
| O-10 | Repository settings: branch protection with required checks, homepage, topics, discussions on | main is unprotected and the repo is undiscoverable; both are owner-only | Turn protection on after the release; fill homepage and topics now |
| O-11 | Documentation scope and budget: API reference, four guides, site split, migration page | Track C is the largest investment in this plan | Approve A-01, A-02, A-04 now; defer the site split to a second pass |
| O-12 | Live-evidence policy: Google key for one live media call, E2B key for T-70, or accept the documented residual | The release note must not imply live evidence that does not exist | Accept the residual for 0.2.0 and word the note; decide on E2B after the release |
| O-13 | Browser CI: fund the runner or accept the demoted wording | The README's browser claim is stronger than the test evidence | Demote the wording now; decide the runner with the 0.3 budget |
| O-14 | Confirm 0027's D-01 sub-choice; resolve 0005's React line and 0002's overdue baseline condition | Three decision records are waiting on the owner and one is past its date | Confirm D-01; pick the React line; re-run or write the ten Contract blocks for 0002 |
| O-15 | Upstream and announcement: post the prepared #1998 comment; publish the HF blog draft; announce 0.2.0 with the migration guide | These are the distribution moves the Step Zero test depends on | Post after the release, not before; the draft is ready |
| O-16 | Gate scope and cadence: Prettier, coverage, bundle size, and whether to add npm provenance or trusted publishing | Each is a small permanent addition to the gate or the release path | Approve Prettier and bundle size now; measure coverage first; provenance after the next release |

---

## 11. Limits of this review

This review is evidence-based but not exhaustive in execution: it read the repository and the live registry and CI, and it ran the checks in section 2, but it did not run the full gate to completion, did not publish, and did not exercise live providers, Docker, E2B, a browser, Bun or Deno. Two findings (the docs-site /docs/index.html 404 and the true npm download trend) are flagged for confirmation rather than asserted. Test counts in docs are quoted, not re-measured. If any owner decision above is taken differently, the affected findings change with it — the release is still the first move in every branch of the decision tree except "do not release", which the council rejected.

*Prepared 2026-12-04 by the Lead with five read-only audits (plans/specs, release, code/security, docs/context pack, competitors) and the qiyas-council. Sources: repository at 9e17751, npm registry, GitHub API, and the five audit reports. This file is a record; the live answers remain docs/03-handoff.md and docs/04-tasks.md.*

