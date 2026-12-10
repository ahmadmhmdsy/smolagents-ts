---
"@smolagents-ts/core": minor
---

A deployment can raise the run-limits ceiling explicitly. `resolveLimitsCeiling(overrides?)` merges any subset of `RunLimits` field-wise over `RUN_LIMITS_CEILING` and validates every value (`RangeError` naming the field). `resolveBudget` and `createBudgetHandle` take that resolved ceiling as their third argument, and `AgentOptions.limitsCeiling` applies it to every run of an agent; a caller-held budget handle is wrapped run-locally so its maxima can only tighten and its counters stay shared and unmutated. The exported default ceiling is unchanged, so an omitted option is byte-identical to today. Cost stays advisory: a route the shipped price table does not price reports `costPricing: unknown` and a dollar cap cannot bind it.
