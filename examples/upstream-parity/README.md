# upstream-parity — upstream smolagents examples, recreated and runnable

Nine of the upstream project's runnable demo scripts, rebuilt against this port. Each file
recreates one upstream example, and each is runnable twice over: as a **demo** that prints a
readable transcript, and as a **test** that asserts its behaviour. The point is evidence, not
showmanship: every recreation names what it reproduces 1:1, what it substitutes, and what it
cannot reproduce at all. The comparison is written up in
[docs/reports/2026-12-04-example-parity.md](../../docs/reports/2026-12-04-example-parity.md).

Upstream reference: `huggingface/smolagents` at commit `96f33fa` (v1.27.0.dev0).

## Quick start

From the repository root, after `pnpm install`:

```bash
pnpm --filter example-upstream-parity run demo                 # all nine, with a summary
pnpm --filter example-upstream-parity run demo:rag-bm25        # one example
pnpm --filter example-upstream-parity run demo -- --only=01,07 # the runner's filter
```

From this directory, the same commands are shorter:

```bash
pnpm demo
pnpm demo:multiple-tools
```

Then re-run the proof layer:

```bash
pnpm vitest run --project example-upstream-parity   # 9 files, 25 tests
pnpm --filter example-upstream-parity run typecheck
```

No network, no keys, no API accounts: every model reply is a scripted transcript, every
provider call is an injected fetch, every MCP server is an in-process transport, and every
tool that upstream reaches over HTTP answers from fixed data. The loop, the tools, the
executors and the adapters still run for real — so the console shows what the library actually
does, not a recording of it.

## What a demo prints

Each demo opens with the upstream file it recreates, what to watch, and what the offline run
substitutes. Then it prints the task, the step-by-step run, and the run's facts:

```text
[2] action (answers in this step)
  thought: I should call the weather tool for Paris in Celsius, convert 100 USD to EUR,
  and ask for the time in Europe/Paris, then answer with all three.
  code:
    const weather = await get_weather({ location: "Paris", celsius: true });
    ...
  tool call: get_weather({"location":"Paris","celsius":true})
    result: The current weather in Paris is partly cloudy with a temperature of 21 °C.
  tool call: convert_currency({"amount":100,"from_currency":"USD","to_currency":"EUR"})
    result: 100 USD is equal to 92.00 EUR.

[3] final answer
    {"weather":"...","converted":"...","time":"..."}

  tokens: 0 total (input 0, output 0)
  The model output is scripted, so the loop is real and the clock is not: run
  time here measures the machine, not a provider.
```

The runner adds a pass/fail line per example and exits non-zero if any example fails; a demo
run is a smoke test of the whole parity surface, not only a tour.

`demo/transcript.ts` is the shared printer (headers, step walking, usage, trace trees) and
`demo/run-all.ts` is the runner. Neither is an upstream recreation; the nine files beside them
are. [WALKTHROUGH.md](./WALKTHROUGH.md) explains each example one by one.

## The nine examples

| #   | command                          | upstream example                           | what to watch                                                           | tests |
| --- | -------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------- | ----- |
| 1   | `demo:multiple-tools`            | `multiple_tools.py`                        | three tools called from one generated program, all in the final answer  | 2     |
| 2   | `demo:text-to-sql`               | `text_to_sql.py`                           | the model writes SQL, a real database answers, a row comes back         | 2     |
| 3   | `demo:agent-from-any-llm`        | `agent_from_any_llm.py`                    | one tool and one answer through three provider protocols                | 2     |
| 4   | `demo:structured-output-tool`    | `structured_output_tool.py`                | one MCP tool switch: text block vs structured object                    | 4     |
| 5   | `demo:inspect-multiagent-run`    | `inspect_multiagent_run.py`                | delegation, per-agent usage, an OTel-shaped trace folded from events    | 2     |
| 6   | `demo:async-agent-do-web-search` | `async_agent/main.py`                      | two runs in flight together, ordered event stream                       | 2     |
| 7   | `demo:rag-bm25`                  | `rag.py`                                   | two retrievals in one run, memory reset vs continuation, a known gap    | 4     |
| 8   | `demo:sandboxed-execution`       | `sandboxed_execution.py`                   | code computes, host unreachable, runaway stopped, bridge intact         | 4     |
| 9   | `demo:plan-customization`        | `plan_customization/plan_customization.py` | the plan as a typed step, continuation, cancellation — partial fidelity | 3     |

The `src/` modules hold the fixed data, tool contracts and scripted transcripts; the run logic
lives in `test/` (assertions) and `demo/` (the readable run). Duplication between the two is
deliberate: a test is written to fail loudly, a demo is written to be read.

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
tests and demos share; it is not an example.

## What the recreations do not cover

The report records this in full; in short:

- no live model, provider key, MCP subprocess, Docker/E2B/Modal backend or benchmark traffic;
- provider replies are shaped like the recorded wire fixtures, not recorded from a call made
  in this run;
- the guest language is JavaScript by design, so upstream's Python-only examples
  (`gradio_ui.py`, `open_deep_research`, `multi_llm_agent.py`, `rag_using_chromadb.py`,
  `smolagents_benchmark`, `server`) are not recreated;
- plan customization is partial: the review-and-edit seam has no counterpart yet.

## Rules the recreations follow

1. A substituted seam is named in the file's header comment and in the demo's banner, with the
   reason.
2. Nothing is asserted that the run does not show. Gaps and surprising current behaviour are
   asserted as they are, never papered over.
3. No live model, no network, no sleeps, no wall-clock assertions, no randomised data.
4. A recreation counts as done only when `pnpm vitest run --project example-upstream-parity`
   is green; the report records the count it ran at.
