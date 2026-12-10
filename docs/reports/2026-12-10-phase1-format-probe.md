# Phase 1 format probe — 2026-12-10

**Contract.** This report is the Phase 1 probe evidence for T-101/T-103. It is a record pinned to
the run below, not a live status. The pre-registration is in
`docs/plans/2026-12-10-bridge-package-v1-1-plan.md` ("Phase 1 pre-registration"), written before the
first request. Accounting everywhere: billed = input + output; processed = total; a rate is stated
only over its session denominator (n=6).

## What was asked

Does the route that carries the child emit native tool-call markup when it works through the real
child prompt? And does the installed bridge's `reasoningEffort` path reach a route that accepts the field?

## Method

- **Prompt:** the real CodeAgent system prompt built by `new CodeAgent(...).buildSystemPrompt()` with
  `DEFAULT_INSTRUCTIONS` and six fake tools (`read write edit pwsh glob grep`): 9,612 chars. The parent
  instruction pack was deliberately omitted — it is environment-specific (12 K in the live smoke)
  and would make the probe a different, larger context.
- **Turns:** 6 independent sessions x 8 streaming turns. Each turn sends the conversation so far; a
  fenced reply gets `Observation: <fake result>`, an unfenced reply gets the loop's repair
  observation (`Error: No code block found. Reply with exactly one fenced JavaScript code block...`).
  Native markup was matched against `DSML`, `<|tool`, `tool▁calls`, `antml:invoke`, `<function_calls>`, `<tool_call`.
- **Echo:** two non-streaming requests, one with `providerOptions.extraBody = { reasoning_effort: "max" }`,
  one without; metric is HTTP 200 and a returned finish, not quality.
- **Route/model:** `opencode-go/deepseek-v4.1-flash`; one route, fixed for the run.
- **Runner:** `E:/dsh-plugins/dsh-smolagents/test/format-probe.mjs`, resumable; the first attempt was
  killed by the tool runner's 120 s deadline after 40 turns and resumed, so the corpus is 48 turns
  from one script version.

## Result

| measure | value |
|---|---|
| sessions / turns | 6 / 48 |
| turns with a fence | 48 / 48 |
| turns with native markup | 0 / 48 |
| sessions with >=1 markup reply | 0 / 6 |
| transport errors | 0 |
| billed input / output | 118,820 / 6,738 |
| processed total | 125,558 (cache 0) |
| wall (probe + echo) | about 2.5 min |

Reasoning echo: plain 200 (`stop`, 1.43 s), effort-max 200 (`stop`, 1.34 s). The field is accepted by this
route; the probe does not prove the bridge's DSH-level forwarding changes the body (the bridge test
A3 covers the local mapping).

## Decision against the pre-registered rule

The rule was: a markup-bearing reply must become a repair observation before a converter is
considered; if >=1 session shows markup, check Phase 4's 13+6 corpus threshold and repeat the probe
at that size before converter code. Here markup was 0 in 6 sessions, so **no converter is justified
by this evidence**; the 13+6 corpus is not started. T-101 stays open for the wiring smoke and any
future route evidence, not for a converter.

## Honest limits

- The probe bounds the base prompt's format tax; a pack-heavy child (live smoke: 9,612 + 12,169
  chars) was not measured. The 2026-12-09 controlled probe found 2/4 non-stream and 4/4 stream
  DSML under the *harness child* prompt; this run found 0/48 under the base package prompt, so the
  earlier stream result is not reproduced here and must not be pooled with it.
- Sessions are independent conversations but share one route and one model; no rate over other
  models is claimed.
- No tool executed; a fenced reply is not evidence that the execution plane works (Phase 0's
  offline A-tests and the live smoke cover that separately).
- n=6 bounds any "0%" statement: the 95% upper bound on per-session markup with 0/6 is about 39%.

## Artifacts

- `.dsh/prodbench/2026-12-10/phase1/probe.json` — summary above.
- `.dsh/prodbench/2026-12-10/phase1/probe-raw.jsonl` — 48 full replies with usage and timing.
- `.dsh/prodbench/2026-12-10/phase1/echo.json` — the two echo requests.
