# Report — T-107: condensation in the bridge child, and what the A/B measured

**Contract**

- **Role:** the completion record for T-107. It names the wiring that landed in the plugin, the
  policy echo a caller can inspect, and the result of the one live off/on comparison the owner
  approved. The live answer for configuring the plugin stays in its README; the policy design stays
  in the 0.4.0 implementation report and the plan.
- **Mutability:** history pinned to the revision it was written at; a later A/B or a policy change
  gets its own report.
- **Read when:** deciding whether to configure condensation on the bridge child, or reviewing the
  exchange between a hidden step and the model's willingness to redo it.
- **Update when:** never for this revision.

- **Date:** 2026-12-11 (Asia/Baghdad).
- **Owner gate:** the owner approved T-97 and T-107 and their spend on 2026-12-11; the 0.4.0 release
  and profile reinstall were approved separately on 2026-12-10.
- **Base:** core 0.4.0 published; plugin 1.2.0 on `@smolagents-ts/core ^0.4.0` and
  `@smolagents-ts/exec-quickjs ^0.4.0`; web profile running the installed bundle.

## What was wired

The plugin row already forwarded limits, tools and the instruction pack. T-107 adds one optional
block, `condensation`, to the same row. The runner parses it into the package's
`CondensationOptions` shape, passes it to the child, and keeps the serialized policy in the run's
evidence even when a policy is rejected or the child fails. A configured child now reports:

- the applied policy, compaction count, summary usage, whether that usage was reported, the cost
  basis, and each compaction's trigger, forgotten-step count, before/after estimates and saving;
- every skip with its step index, trigger and reason;
- the same echo inside `run.json`, on success and on failure.

The tool result uses the caller-facing `tokens` vocabulary (`input`, `output`, `total`) for the
summary usage, including per-compaction usage, so the registered output schema accepts it. The
render adds one line naming the count, summary tokens, cost line, skips and the policy. Offline
coverage extends to A16 (a ceiling above 100M), A17 (deterministic echo and artifact), A18 (model
summary spend), A19 (failed child still reports condensation) and A20 (tool result and render).

The bundle is 1.2.0. The web profile install is a file copy; every rebuilt `dist` file was compared
by SHA-256 with the source (9 of 9 equal). The GUI was restarted at 13:15 so the new modules loaded.

## The A/B

One task, both arms, same route and child limits (`maxTotalTokens` 4,000,000, 120 turns,
150 ceiling turns, 900 s wall; `costPricing: unknown` so no dollar figure is possible). The task
reads six repository documents, exactly one per action step, and asks for each line count plus the
sum. The answer is checkable; the off arm answered 720 in all six rows, and so did the on arm.

| arm | processed | billed (input + output) | cache | action steps | memory steps | tool calls | wall | compactions | summary usage |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| off (bundle default) | 125,079 | 25,879 (25,249 + 630) | 99,200 | 7 | 10 | 6 | 17.7 s | — | — |
| on (policy below) | 330,621 | 162,173 (157,402 + 4,771) | 168,448 | 24 | 48 | 28 | 107.2 s | 21 | 0 |

The on policy was `softLimitTokens: 5000`, `hardLimitTokens: 10000`, `keepRecentSteps: 2`,
`tailTokens: 2000`, deterministic summary, `maxCompactionsPerRun: 8`, `minStepsBetween: 1`,
token payoff ratio 2. The echo reported 21 compactions, every one triggered by the hard line, three
skips with reason `space`, zero summary tokens and cost basis `unknown`. Both arms succeeded; the
on arm spent 2.64 times the processed tokens, 6.3 times the billed tokens and 4.3 times the wall,
and took 24 action steps where the off arm needed 7. The extra calls were re-reads of the same six
files: the model no longer saw its earlier reads, so it repeated them.

Before the measured arm, a pilot with `softLimitTokens: 30000` and `hardLimitTokens: 60000` ran the
same task and produced 56,078 processed tokens with 11 action steps and **no** compaction: the
transcript never reached the trigger, so that policy changed nothing and cannot be an A/B arm. The
5,000/10,000 policy was chosen to force the trigger inside the short task. It did, and the forcing
is exactly what the result rules out for this task: the child's instruction pack alone put the
estimate over the hard line, so every boundary was a hard boundary downstream of the first two
skips, and the policy's own `maxCompactionsPerRun` bound does not apply to the hard safety line
(by design, a hard trigger keeps the next call safe; only soft attempts respect the cap and
spacing).

## What this result says, and does not say

- **Observed:** on a task whose next step depends on remembering which reads are done, hiding steps
  behind deterministic summaries made the model redo them. The saving from a smaller prompt was
  smaller than the cost of the repeats.
- **Observed:** a threshold below the unavoidable instruction-pack baseline is not a congestion
  policy; it is a switch that makes every boundary hard. The package validates `soft < hard` but
  cannot know the instruction pack a deployment will send.
- **Not measured:** a threshold above that baseline, on a task whose progress is not a list of
  hidden steps, or with a model summary that preserves the needed fact. The 30,000 pilot shows the
  other failure mode: a threshold above the run's whole transcript does nothing at all.
- **Not a rate:** n = 1, one task, one route, one day. The numbers are one comparison, not an
  expected saving; the route is unpriced, so no dollar claim is made.
- **Still true:** the child was correctly limited and the answer was correct in both arms. The
  feature is not broken; the chosen configuration was wrong for the work.

## Acceptance

- **T-97:** a live child echoes a 4,000,000 total-token budget from a 4,000,000 deployment ceiling,
  with no `limitTotalTokens` stop; a profile override raised the ceiling to 200,000,000 live, the
  child echoed that value, and the override was removed. A16 covers the same acceptance offline.
  The value is deployment configuration, not a compiled constant.
- **T-107:** the child accepts a serializable policy, applies it, and reports the policy, count,
  usage, cost basis, per-compaction sizes and skips in the tool result and in `run.json`; one
  off/on comparison on the same task was run and is recorded above; the default remains off and the
  profile override was removed.

## Recommendation

Keep condensation off unless a deployment has a task where the model can afford to lose its step
history and a measured threshold above the instruction-pack baseline. If it is configured, set the
hard line well above the baseline, keep enough recent steps that the current sub-task stays visible,
and compare on a task that does not encode progress as hidden steps. The next useful experiment is
a conservative policy on a non-history task with a checkable finish; it is not another run of the
configuration above.

## Evidence

- Off arm: `.dsh/condensation-ab/arm-off.json`; artifact
  `C:/Users/AHMADM~1/AppData/Local/Temp/dsh-smolagents-runs/b2c262e9-e3dc-4081-bc37-2c19bdff755e`.
- On arm: `.dsh/condensation-ab/arm-on.json`; artifact
  `C:/Users/AHMADM~1/AppData/Local/Temp/dsh-smolagents-runs/9b52ed63-65b0-4c62-b262-d19de74d6716`.
- Pilot: `.dsh/condensation-ab/arm-on-pilot-30k.json`.
- Plugin tests: `npm test` in `E:/dsh-plugins/dsh-smolagents`, 28/28, including A16–A20.
- Profile: `C:/Users/AhmadMhmoud/.dsh/profiles/web`, plugin 1.2.0 on core 0.4.0; the temporary
  override that carried the on policy was removed and a smoke call then read no `condensation` and
  a 4,000,000 total-token ceiling.
