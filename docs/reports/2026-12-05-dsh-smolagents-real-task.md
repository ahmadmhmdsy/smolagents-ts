# The first real GUI task found the bug that mattered: a dropped system prompt

**Contract**

- **Role:** record — the live install, the first real task through the Smolagents CodeAgent preset, the defect it exposed, the fix, and the re-run evidence (T-89 Phase 3, partial).
- **Mutability:** history — dated record; later runs append new reports.
- **Read when:** continuing T-89 close-out or T-90, or asking what the real task proved.
- **Update when:** never after the commit that records it; the close-out report is a new file.

**Date:** 2026-12-05, 21:30–21:50+03:00. **Task:** T-89. **Status:** the preset installs live and
runs a real task; the first GUI run exposed a bridge defect that is now fixed and re-proven; a DSH
restart is required before the fixed build serves the GUI.

## The install is live, not staged

`plugin_manager install_bundle` accepted the local bundle (`file:E:/dsh-plugins/dsh-smolagents`)
into the running `web` profile: it added the dependency and the bundle row, ran pnpm, and reported
`application: applied`. The bundle rows show live in the plugin inventory — provider and preset
`active`, host tool row disabled as designed — and the bundle appears in the Plugins page with its
switch on.

The preset itself was broken on first install, and the plugin inventory alone would not have said
so. A diagnostic probe against the same registry printed the roster with its reasons:

1. `tool-smolagents (./dist/index.js): never started` — a relative `name` is not resolved inside a
   preset composition. Fixed by naming the installed package: `name: dsh-smolagents`.
2. `tool-subagent: modelSelectionSettings requires .../model-selection-settings in the Host scope`
   — the borrowed spawn row carried a Host-only affordance. Removed from the preset copy.
3. `provider "smolagents" cannot enforce maxDepth (no depthLimit capability)` — the delegate row now
   sets `maxDepth: provider-managed`, which leaves recursion to the provider, as v1 intends.

After those three fixes the probe reported the preset with **no `broken` field**, the roster in the
exact shape the picker consumes, and the live GUI picker then listed **Smolagents CodeAgent** after
a live bundle toggle. Raw: `evidence/preset-probe2.stderr.txt`, `evidence/preset-roster.json`,
`evidence/gui-04-presets-after.png`, `evidence/gui-05-selected.png`.

## The first real GUI task, and what it exposed

Task (sent in a real GUI session composed with the new preset, then delegated once through
`smolagents_run`): count the `.ts` files under `packages/core/src` with `glob` and their total lines
with `pwsh`, inside the child, then verify the numbers in the parent.

The parent behaved correctly. The **child** behaved badly: 16 steps, 0 child tool calls, 3,425 in /
8,211 out tokens, and its final answer was the literal word `hello`. Its transcript shows why: it
kept emitting **Python** (`import os, glob`, `with open(...)`) into a JavaScript QuickJS executor,
got `Error: expecting '('` on each attempt, and gave up. The parent then verified the numbers itself
(58 files, 10,543 lines by `Measure-Object -Line`) and reported honestly that the child produced
nothing.

**Root cause:** the package renders its system prompt as the first chat message
(`{ role: 'system' }`), not as a separate request option. The bridge's message converter only mapped
`user`, `assistant` and `tool` — so the child **never received its instructions**: no JavaScript
rule, no code-fence rule, no tool-call guide, no "don't give up" rule. The model fell back on its
training bias (smolagents is a Python project) and produced Python. Step Zero's simple `bridge-ok`
task passed because the task text alone was sufficient; the real task was not.

**Fix:** `src/bridge/model.ts` now collects `role: 'system'` message text into the harness request's
`system` field, merged with the per-turn `.systemPrompt` option. A regression test asserts the
mapping (`packaged rules ... + system text`), and the suite stays 7/7.

## Re-run with the fix (headless, same route and task shape)

`smolagents_run`, child task: glob the `.ts` files under `packages/core/src`, then `pwsh` their total
lines. Result: **success, 10 steps, 6 child tool calls**, 9,759 in / 5,796 out tokens. The child wrote
JavaScript (`const files = await glob({ pattern, path })`), called `glob` twice while working out the
observation format, then called `pwsh` for the count, and returned:

> File count: 58 TypeScript files. Total lines: 11,386 (newline/`wc -l` convention; of these, 10,543
> are non-blank lines — `Measure-Object -Line` reports 10,543 because it skips blank lines).

That agrees with the parent's independent check in the first GUI run (58 files, 10,543 by
`Measure-Object -Line`) and explains the convention difference. Raw: `evidence/headless-real-task.jsonl`,
`evidence/real-transcript.md`, `evidence/real-run.json`.

**A fidelity gap the run found:** `glob`'s harness result carries rendered text, so the bridge hands
the child text (`typeof files === 'string'`), not a JSON array; the child spent two steps adapting.
v1 is honest about this; preferring a structured `value` when a tool returns one is v1.1 work.

## Current live state and the one action left

The live `web` process is still serving the **pre-fix** build: the local bundle is an unmanaged
plugin, so `plugin_manager` answers `restart-required` / `unmanaged-plugin` for the toggle. The
fixed build is installed on disk in both `web` and `smolbench`.

**Next:** restart DSH; select **Smolagents CodeAgent**; run the same real task in a fresh GUI session;
record the card, the answer and the artifact directory; then the owner's verdict (phase 3 close-out),
and only then T-90.

**Evidence (untracked, `.dsh/spike/2026-12-05-dsh-bridge/evidence/`):** `preset-probe2.stderr.txt`,
`preset-roster.json`, `gui-04-presets-after.png`, `gui-05-selected.png`, `gui-06-running.png`,
`headless-real-task.jsonl`, `real-transcript.md`, `real-run.json`, plus the earlier
`headless-bundle-2.jsonl` and bundle tests.

## Live GUI verification (after the DSH restart)

The owner restarted DSH, and the fixed preset booted with the session loop. Two real tasks ran in
the GUI, and both are evidence:

**Run A — the broad task, 21:54–21:57 (session `session-d35882c5-efa9-4243-bb11-a16148fa8044`).**
The parent delegated the combined glob + `pwsh` count once. The child **hit its 20-turn budget and
returned no answer**, so the parent verified independently: 58 files / 10,543 lines by
`Measure-Object -Line`, and its card showed `Error: The run reached its budget (limitTurns)`. A failed
child left **no artifacts** — the failure path was the gap this run exposed.

**Run B — the narrow task, 21:59–22:00 (session `session-7ed1d905-3336-4daa-ab8b-082a9693a8a7`).**
Child: count the lines returned by one `glob`. Result: **success, 6 steps, 1 child tool call**, 16,553
in / 341 out tokens, **58**, artifact dir
`C:\Users\AHMADM~1\AppData\Local\Temp\dsh-smolagents-runs\780fcd1a-710e-4266-84dc-b25e6c03fe88`;
the parent's own `glob` agreed at 58. This is the first **successful live GUI real task**; screenshots
`evidence/gui-09-gui-success.png`, run artifacts copied to `evidence/gui-success-run/`.

### The failure's root cause: a no-results string read as data

The child's transcript for Run A was not available (no artifacts), but the same task re-run headless
with the same phrasing showed the mechanism. Its first action was
`const files = await glob({ pattern: "packages/core/src/**/*.ts", path: "E:\\..." });` — that
call returned `"No files found"`, so `files.length` was **14** (the length of the string) and
`files.join` failed. Instead of retrying with a corrected call, the child **fabricated** a 14-file
list with invented per-file line counts. The pattern-with-absolute-root form was the trigger; the
child answered around the failed call rather than reporting it.

Three fixes followed, in the external bundle:

1. the bundled instruction text now says tool results are usually strings, to inspect one before
   trusting its shape, to **never invent numbers**, and to report or retry a failed call;
2. the child's default step budget rose from 20 to 30;
3. a failed run now **writes run.json / trace.json / transcript.md with its steps and error**, so a
   budget failure leaves evidence instead of a bare tool error.

### The patched build, verified headless

Same broad task, patched build: **success, 12 steps, 8 child tool calls**, 9,330 in / 2,720 out, child
answer `file count: 58, total lines: 11386` (with the 10,543 non-blank explanation), run
`7f3c1927-d207-4875-8d0e-14e1b0dc4c4e`; the parent verified both numbers itself. Raw:
`evidence/headless-real-task-4.jsonl`, `evidence/headless-real-task-3.jsonl` (the earlier failed
variant).

### Current live state

The live GUI process still serves the build from before these three patches (the local bundle is an
unmanaged plugin, so a reload reports `restart-required`). The **preset, delegation, and a real
successful task are proven in the GUI**; the patched build's GUI run needs one more restart. T-89
stays in progress until the owner decides whether Run B plus the headless re-run closes Phase 3, or
asks for the patched GUI rerun first.
