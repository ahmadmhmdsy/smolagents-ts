# Guide — make a long run cheaper without letting the bill spike

**Contract**

- **Role:** choose and configure the agent's condensation policy, and read what it saved and spent.
- **Mutability:** rewrite in place.
- **Read when:** a run's transcript grows without bound, or its token bill must be bounded without losing the run.
- **Update when:** a public `condensation` option, a `RunResult.condensations` field, or a memory condensation event changes.

- **Tested by:** `packages/core/test/condensation-policy.test.ts`
- **Last checked against the code:** 2026-12-10

## The short answer

Condensation is off unless you set `AgentOptions.condensation`. Everything below is a policy field, not a code change; an omitted policy is byte-identical to the 0.3.0 behaviour.

| you want                            | set                                                                       | what it does                                                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| an absolute token ceiling           | `trigger.softLimitTokens`, `trigger.hardLimitTokens`                      | the soft line condenses under the guards; the hard line is a safety line and bypasses the payoff gate                      |
| a fraction of the context window    | `trigger.softRatio`, `trigger.hardRatio`                                  | needs `trigger.windowTokens` or `ModelCapabilities.contextWindow`; a ratio without a window is a construction `RangeError` |
| the 0.3.0 policy unchanged          | `softLimit`, `hardLimit`, `keepRecent`, `summarize`, `estimate`           | the legacy shape keeps its exact thresholds and count-only fallback                                                        |
| recent context kept                 | `keepRecent` or `retain.keepRecentSteps`, plus `retain.tailTokens`        | the tail floor selects whole steps only, so a tool call and its result never separate                                      |
| no model call for the summary       | `summary: { kind: "deterministic" }` (the default when a policy is given) | a bounded digest of the forgotten steps; known zero spend                                                                  |
| a built-in model summary            | `summary: { kind: "model", maxOutputTokens, template }`                   | one checkpoint request through your `Model`; its usage is counted                                                          |
| your own summary                    | `summarize` returning `{ text, usage }`                                   | the usage is counted exactly once; a bare string leaves the spend unknown                                                  |
| no summary that cannot repay itself | `economics.payoff: "token"` or `"cost"`, `payoffRatio`                    | default token gate: saved input tokens must be at least `payoffRatio` times the summary's total tokens                     |
| a bounded number of attempts        | `economics.maxCompactionsPerRun`, `minStepsBetween`, `minRemainingSteps`  | defaults are 8, 1 and 0                                                                                                    |

Two rules apply to every shape. First, a summary's usage enters the run exactly once: it is spent against `RunBudget` before the next model call, appears on the `CondensationStep`, and is summed into `RunResult.condensations.usage`. Second, a spend the summarizer did not report is **unknown**, never zero — `usageUnknown` is `true` and no dollar figure is invented. A deterministic summary reports known zero.

Guards decide whether a soft trigger condenses: attempt cap, spacing, remaining steps, space (nothing forgettable), payoff. A hard trigger is the last line: it bypasses the guards except that, once the attempt cap is reached, a hard line lands a local zero-cost summary rather than leaving the prompt over its ceiling.

## Examples

### Configure a ratio-triggered policy

From `guide:config`:

    const condensation: CondensationOptions = {
      trigger: { softRatio: 0.3, hardRatio: 0.6, windowTokens: 1_000 },
      keepRecent: 1,
      estimate: historyChars,
      summary: { kind: "deterministic" },
      economics: { payoff: "none" },
    };

Pass that object as `{ condensation }` to any agent constructor. The ratios are fractions of the usable window: `windowTokens` when given, else the model's declared `capabilities.contextWindow`, minus `reserveOutputTokens`. `estimate` is your token estimate of the message list; the soft and hard lines resolve to the lower of all candidates you provide, so an absolute limit and a ratio can be set together. `keepRecent: 1` is the legacy alias of `retain.keepRecentSteps`; `retain.tailTokens` protects recent whole steps up to a token budget instead.

### Read the spend

From `guide:accounting`:

    // Three model turns at 12 tokens plus one 120-token summary, counted exactly once.
    expect(result.tokenUsage.totalTokens).toBe(3 * 12 + 120);
    expect(result.budget?.totalTokens).toBe(3 * 12 + 120);
    expect(result.condensations).toMatchObject({
      count: 1,
      usage: SUMMARY_USAGE,
      usageUnknown: false,
    });

`result.condensations` is `undefined` when no condensation happened, not a zero object. When a summary returned usage it also carries `cost` and `costBasis: "table"` if the run's price table prices the route; a local-only condensation is a known zero and may carry a zero cost; an unreported model summary has `usageUnknown: true` and `costBasis: "unknown"` with no `cost`. The budget and the result agree because the summary spend is added before the next call.

### Read the event

From `guide:event`:

    expect(found[0]).toMatchObject({
      usage: SUMMARY_USAGE,
      summaryTokens: 120,
      estimatedBefore: expect.any(Number),
      estimatedAfter: expect.any(Number),
    });

Each landed condensation emits `memory.condensed` after the summary exists and before the next model turn; the step index, both size estimates, the trigger and the reported usage are on it. A refused attempt emits `memory.condensationSkipped` instead, with a machine-readable reason such as `payoff`, `interval`, `remaining`, `space`, `unknownCost`, or `compactions`. Log the skip reasons when tuning: a policy that never lands is invisible from the token totals alone.

## Limits

- **Whole steps only.** A condensation forgets complete action steps; it never splits a step or a tool call from its result. Tool-result pruning and splitting are a separate, riskier seam and are not in 0.4.0.
- **No archive in core.** `CondensationArchiveEntry` and `CondensationArchiver` are an injected seam, called before the projection lands. Core writes nothing to disk and ships no recall tool.
- **No guessed window.** Ratio triggers require a declared window or an explicit `windowTokens`; the package has no default window size.
- **The estimate is yours.** `estimate` is a caller-supplied token count; the ratios and limits are only as good as it is. The package's own summaries use the same estimate, not a provider tokenizer.
- **No provider cache model.** The default payoff gate compares tokens. A provider that cache-reads a stable prefix changes the real break-even; the offline Step Zero memo quantifies that gap, and no cache assumption is made for you.
- **Summary quality is not measured here.** A model summary is one checkpoint request bounded by `maxOutputTokens`; it is not a rolling or hierarchical summary. Evaluate it on your own task before trusting a budget figure.

## Next step

Read `where-behaviour-belongs.md` if you are deciding whether this belongs in the constructor, a model wrapper or a plugin; read the evidence in `docs/reports/2026-12-10-condensation-comparison-council.md` before changing a default.
