# upstream-parity — upstream smolagents examples, recreated

Nine of the upstream project's runnable demo scripts, rebuilt against this port and run
deterministically. The point is evidence, not showmanship: each recreation names what it
reproduces 1:1, what it substitutes, and what it cannot reproduce at all. The comparison is
written up in [docs/reports/2026-12-04-example-parity.md](../../docs/reports/2026-12-04-example-parity.md).

Upstream reference: `huggingface/smolagents` at commit `96f33fa` (v1.27.0.dev0).

## Run it

```bash
pnpm vitest run --project example-upstream-parity
pnpm --filter example-upstream-parity run typecheck
```

No network, no keys, no API accounts: every model reply is a scripted transcript, every
provider call is an injected fetch, every MCP server is an in-process transport, and every
tool that upstream reaches over HTTP answers from fixed data. The loop, the tools, the
executors and the adapters still run for real.

## Layout

| file                               | upstream example                           | tests | fidelity                                                                              |
| ---------------------------------- | ------------------------------------------ | ----- | ------------------------------------------------------------------------------------- |
| `src/multiple-tools.ts`            | `multiple_tools.py`                        | 2     | 1:1 tool set and code-agent turn; HTTP data fixed                                     |
| `src/text-to-sql.ts`               | `text_to_sql.py`                           | 2     | 1:1 schema, rows, `sql_engine` tool; SQLAlchemy replaced by `node:sqlite`             |
| `src/agent-from-any-llm.ts`        | `agent_from_any_llm.py`                    | 2     | backend swap across three adapters; live inference replaced by fixture-shaped fetches |
| `src/structured-output-tool.ts`    | `structured_output_tool.py`                | 4     | 1:1 MCP client switch; FastMCP subprocess replaced by an in-process transport         |
| `src/inspect-multiagent-run.ts`    | `inspect_multiagent_run.py`                | 2     | 1:1 managed agent, usage and trace; web tools fixed, exporter in-process              |
| `src/async-agent-do-web-search.ts` | `async_agent/main.py`                      | 2     | 1:1 async run, ordered stream, concurrent runs; no HTTP route                         |
| `src/rag-bm25.ts`                  | `rag.py`                                   | 4     | 1:1 BM25 `retriever` tool and memory reset; dataset and chunking fixed                |
| `src/sandboxed-execution.ts`       | `sandboxed_execution.py`                   | 4     | QuickJS isolation, timeout and bridge; docker/e2b/modal/blaxel not recreated          |
| `src/plan-customization.ts`        | `plan_customization/plan_customization.py` | 3     | partial: plan visibility, continuation, cancellation; edit-before-action seam missing |

`src/model-scripts.ts` holds the two scripted-model helpers and the direct tool context the
tests share; it is not an example.

## Rules the recreations follow

1. A substituted seam is named in the file's header comment, with the reason.
2. Nothing is asserted that the run does not show. Gaps and surprising current behaviour are
   asserted as they are, never papered over.
3. No live model, no network, no sleeps, no wall-clock assertions, no randomised data.
4. A recreation counts as done only when `pnpm vitest run --project example-upstream-parity`
   is green; the report records the count it ran at.
