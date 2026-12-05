# Walkthrough — the nine recreated examples, one by one

This is the long-form guide to the demos in this directory. Each section answers the same four
questions: what upstream does, what this recreation actually executes, what the console will
show, and what is substituted or out of reach. Run one demo at a time, or all nine with a
summary:

```bash
pnpm demo                                  # all nine + pass/fail summary
pnpm demo:multiple-tools                   # one example
pnpm demo -- --only=05,08                  # a subset (prefix match on the name)
```

Nothing here needs a key or a network, and the transcripts are the same on every run except
for the machine's own timing and the generated run ids.

## How to read a demo's output

Every demo is laid out the same way:

| block           | what it is                                                                                |
| --------------- | ----------------------------------------------------------------------------------------- |
| title           | the number in the run-all order, the name and the upstream file it recreates              |
| What this shows | the one behaviour to watch for                                                            |
| Substituted     | what the offline run replaces, and why — if the banner omits it, nothing was replaced     |
| TASK            | the exact task string handed to the agent                                                 |
| RUN             | the finished run's typed steps, in order: thoughts, code, tool calls and results, answers |
| FACTS           | action/planning step counts, token usage, state, run id                                   |
| extra sections  | the example's own point: per-backend tables, traces, retrieved passages, retry behaviour  |

The model is a **scripted model**: it replays a fixed list of turns, which is why
`tokens` may be 0 for a helper model and why the "clock" in _FACTS_ is the machine's, not a
provider's. Everything around the model — the agent loop, the tools, the executor, the
adapters — runs for real, and the tests assert on the same runs.

---

## 1. multiple-tools — `examples/multiple_tools.py`

**Upstream:** a `CodeAgent` is given seven tools (weather, currency, time, jokes, facts, news),
writes one Python program that calls several of them, and answers with the results.

**What happens in the run:**

1. The scripted turn contains a thought and a program that awaits three tools and calls
   `final_answer(JSON.stringify(...))`.
2. `QuickJSExecutor` executes that JavaScript for real; each `await` crosses the tool bridge.
3. The final answer is a JSON object built from the three tool results.

**What you will see:**

```text
[2] action (answers in this step)
  tool call: get_weather({"location":"Paris","celsius":true})
    result: (fixed) Paris weather: partly cloudy, 21 °C.
  tool call: convert_currency({"amount":100,"from_currency":"USD","to_currency":"EUR"})
    result: 100 USD is equal to 92.00 EUR.
  tool call: get_time_in_timezone({"location":"Europe/Paris"})
    result: The current time in Europe/Paris is 2026-12-04T20:15:00+01:00.
```

**What to look for:** the one action step carries three tool calls, in code order, and the final
answer is the object the guest computed — not a sentence the model wrote. The tool descriptions
are what tell the model which arguments to pass.

**Substituted / not covered:** the HTTP-backed tools answer from fixed data; the transcript is
scripted. The tool contracts, the code and the executor are the upstream ones.

**Re-run:** `pnpm demo:multiple-tools` · test: `test/multiple-tools.test.ts`.

---

## 2. text-to-sql — `examples/text_to_sql.py`

**Upstream:** a `CodeAgent` receives one SQL tool whose description carries the schema, writes
a query, and answers from the resulting row.

**What happens in the run:**

1. The SQL tool wraps a real in-memory database with four seed receipts.
2. The scripted turn writes `SELECT customer_name FROM receipts ORDER BY price DESC LIMIT 1`
   and passes it to `sql_engine`.
3. The tool executes the SQL and returns the row; `final_answer` returns it.

**What you will see:**

```text
  tool call: sql_engine({"query":"SELECT customer_name FROM receipts ORDER BY price DESC LIMIT 1"})
    result: {"customer_name":"Woodrow Wilson"}
```

**What to look for:** the question names no column and no table; the schema lives in the tool
description, which is how the model knew what to query. The answer is a row read from the
database, not text.

**Substituted / not covered:** upstream builds the table with SQLAlchemy; this uses Node's
built-in `node:sqlite` driver, so the recreation adds no dependency. The generated SQL is
scripted because there is no live model.

**Re-run:** `pnpm demo:text-to-sql` · test: `test/text-to-sql.test.ts`.

---

## 3. agent-from-any-llm — `examples/agent_from_any_llm.py`

**Upstream:** the same agent and question run against any supported LLM by swapping the model
class (Hugging Face Inference, LiteLLM, OpenAI, Transformers, and so on).

**What happens in the run:** the demo loops over three shipped adapters — an
OpenAI-compatible chat-completions backend, Anthropic's Messages API and Gemini's
`generateContent` — and for each one:

1. injects a scripted `fetch` that answers the adapter's own wire format;
2. runs a `ToolCallingAgent` with the `get_weather` tool;
3. prints the action steps, the request URL the adapter used, and the final answer.

**What you will see:**

```text
------------------------------------------------------------------------------
 BACKEND: GEMINI (GEMINI-2.5-FLASH)
------------------------------------------------------------------------------
  first request: https://fixture.invalid/v1beta/models/gemini-2.5-flash:generateContent
  model turns: 2
  final answer: The weather is UNGODLY with torrential rains and temperatures below -10°C
```

**What to look for:** the tool runs once per backend with the same argument
(`{"location":"Paris"}`), and all three answer with the same sentence. The request body and
the reply shape differ per provider, and that difference lives entirely in the adapter — the
loop and the tool do not know which provider answered.

**Substituted / not covered:** the scripted `fetch` returns fixture-shaped responses, so no
key is used and no live inference happens. The in-process Transformers branch has no
counterpart in this port.

**Re-run:** `pnpm demo:agent-from-any-llm` · test: `test/agent-from-any-llm.test.ts`.

---

## 4. structured-output-tool — `examples/structured_output_tool.py`

**Upstream:** an MCP server exposes a weather tool whose output is a pydantic object. With
`structuredOutput=False` the adapted tool returns the text block; with `True` it returns the
structured object, which the agent can compute from.

**What happens in the run:**

1. An in-process MCP transport answers `initialize`, `tools/list` and `tools/call` for
   `get_weather_info`.
2. The client is opened twice: once with the switch off, once on. Each time the demo lists tools,
   checks whether an output schema is attached, and calls the tool directly.
3. With the switch on, a `CodeAgent` runs the tool inside QuickJS and converts 22.5 °C to
   72.5 °F from the structured field.
4. A final section sends a schema-violating value (`temperature: "warm"`) and reports whether
   anything rejected it.

**What you will see:**

```text
  tool answer: Weather in Tokyo: 22.5 C, partly cloudy, humidity 65%.       ← switch off
  tool answer: { "location": "Tokyo", "temperature": 22.5, ... }          ← switch on
  value satisfies the carried schema: false                               ← honest note
```

**What to look for:** the same call returns different _shapes_ under the two settings, and the
agent can only compute `72.5` in the structured case. The last section is intentionally
unflattering: on the normal tool path the output schema is **carried** on the adapted tool but
**not enforced**, so a bad value passes through. Upstream validates with pydantic here; the
report records this as an open decision (task T-87).

**Substituted / not covered:** the FastMCP stdio subprocess is replaced by an in-process
transport with the same verbs and JSON; the model transcript is scripted.

**Re-run:** `pnpm demo:structured-output-tool` · test: `test/structured-output-tool.test.ts`.

---

## 5. inspect-multiagent-run — `examples/inspect_multiagent_run.py`

**Upstream:** a manager agent delegates a research question to a managed web-search agent, then
the finished run is inspected: token usage, action steps and the trace.

**What happens in the run:**

1. A child `ToolCallingAgent` is given two fixed web tools and a three-turn transcript
   (search, visit, answer).
2. A manager `CodeAgent` gets one call to `search_agent` and answers with its report.
3. The demo folds the manager's event stream into a `TraceBuilder` trace and reads the child's
   own `run.completed` event for its usage.

**What you will see:**

```text
  manager tokens: { "inputTokens": 300, "outputTokens": 60, "totalTokens": 360 }
  child tokens:   { "inputTokens": 390, "outputTokens": 82, "totalTokens": 472 }
  manager + child: 832
- run [ok]
  - step.0 [ok]
    - tool.search_agent [ok]
        output: Here is the final answer from your managed agent 'search_agent': ...
```

**What to look for:** the manager's result does **not** fold in the child's tokens — each run
reports its own turns, which is why the demo prints the sum separately. The delegation is an
ordinary tool call in the manager's action step, and its `result` is the managed-agent template
wrapping the child's answer. The trace is folded from the same events the loop emitted.

**Substituted / not covered:** both models replay scripted transcripts and the web tools answer
from fixed pages. Phoenix/OpenInference exporting is not recreated; the trace is the
OTel-shaped span tree this port produces.

**Re-run:** `pnpm demo:inspect-multiagent-run` · test: `test/inspect-multiagent-run.test.ts`.

---

## 6. async-agent-do-web-search — `examples/async_agent/main.py`

**Upstream:** a Starlette endpoint submits the synchronous agent run to a worker thread and
awaits the result, so the request handler does not block the server.

**What happens in the run:** this port's run is already async, so the demo proves the contract
the endpoint depends on instead of rebuilding the server:

1. Two agents start `run()` while a gate holds both model calls; the demo prints that both
   loops are inside their model call and neither has settled.
2. Opening the gate lets both complete, and each agent's answer shows it saw its own task.
3. A second part awaits `run()` (a `Promise`) and consumes `stream()` to show event order.

**What you will see:**

```text
  model calls started: 2
  run A settled: false
  run B settled: false
  event order: run.started → step.started → message.delta → code.delta → usage.updated →
  message.completed → code.completed → observation.completed → run.completed
```

**What to look for:** concurrency is real — both loops are suspended inside their model call at
the same time — but the proof is a gate, not a sleep, so the fact is deterministic. The event
stream is ordered and ends with exactly one terminal event.

**Substituted / not covered:** there is no Starlette route and no worker thread; the
`StartGate` stands in for "the request has arrived and the run has started".

**Re-run:** `pnpm demo:async-agent-do-web-search` · test: `test/async-agent-do-web-search.test.ts`.

---

## 7. rag-bm25 — `examples/rag.py`

**Upstream:** a retrieval-augmented agent answers from the Hugging Face documentation using a
BM25 retriever supplied as a tool, with an explicit memory reset between questions.

**What happens in the run:**

1. Six fixed passages are indexed by a user-space Okapi BM25 implementation and wrapped in the
   `retriever` tool.
2. A `CodeAgent` runs twice: first asks which pass is slower, then asks how weights are updated
   after the backward pass. Each turn retrieves and answers from the returned passages.
3. A second section compares BM25 with the shipped `Retriever` on the same corpus, and a third
   shows the memory boundary: a default fresh run starts clean, `{ reset: false }` keeps the
   transcript.
4. A last section deliberately reuses a `QuickJSExecutor`-backed agent to show the documented
   one-run-only limit and its message.

**What you will see:**

```text
  fresh run transcript holds the earlier question: false
  continued transcript holds the second question: true
  second run: the run did not complete: This QuickJS executor has been disposed; one instance serves one run.
```

**What to look for:** retrieval is an ordinary tool, so its output is an observation the model
sees; the fresh-run default is what upstream's `agent.memory.reset()` expresses as a run option;
and the BM25 vs shipped-retriever comparison is honest about both being lexical offline — a
paraphrased query can miss the right passage.

**Substituted / not covered:** the documentation dataset and chunking are fixed; BM25 is
implemented in this example instead of LangChain's retriever; the transcript is scripted.

**Re-run:** `pnpm demo:rag-bm25` · test: `test/rag-bm25.test.ts`.

---

## 8. sandboxed-execution — `examples/sandboxed_execution.py`

**Upstream:** the same question runs under an isolated executor — remote sandboxes (Docker,
E2B, Modal, Blaxel) that compute, cannot reach the host, can be stopped, and talk back through
tool calls.

**What happens in the run:** one demo, four sections, all on the shipped QuickJS-WASM realm:

1. **Compute** — the guest converts 155 m and 58 km/h and computes `9.6 seconds`.
2. **Isolation** — `process`, `require` and `fetch` throw `ReferenceError` inside the guest.
3. **Timeout** — a `while (true)` is cut at a 50 ms execution deadline with a typed
   `AgentTimeoutError`, and a later step can still answer.
4. **Bridge** — `action.requested` / `action.result` events show each tool's arguments and
   result crossing intact.

**What you will see:**

```text
  process: ReferenceError: 'process' is not defined
  typed error: AgentTimeoutError (AGENT_TIMEOUT)
  call 1: web_search({"query":"leopard speed and Pont des Arts length"})
  result 1: Fixed web snippet for "...": the Pont des Arts in Paris is 155 metres long. A leopard can run at 58 km/h...
```

**What to look for:** isolation is the realm's, not the model's; the timeout is enforced by the
executor, and the agent survives to answer; tool arguments and results cross as structured
events, which is what a remote executor would have to serialise.

**Substituted / not covered:** only the QuickJS backend runs. Docker needs a daemon, E2B a key,
and Modal and Blaxel have no backend here; those four are named as not recreated. The web
facts are fixed.

**Re-run:** `pnpm demo:sandboxed-execution` · test: `test/sandboxed-execution.test.ts`.

---

## 9. plan-customization — `examples/plan_customization/plan_customization.py`

**Upstream:** the planning pass becomes a review point — the user can approve, rewrite or cancel
a plan before the agent acts on it.

**What happens in the run:** this recreation is deliberately labelled **partial**:

1. A run with `planningInterval: 1` produces a typed `PlanningStep` and
   `planning.started`/`planning.delta`/`planning.completed` events. The plan text is printed.
2. A second task runs with `{ reset: false }`, so the plan and earlier transcript stay in
   memory; the demo reports both plan counts.
3. An already-aborted `AbortSignal` cancels the run with `AgentCancelledError`.

**What you will see:**

```text
  plan recorded: true
  planning events: [ "planning.started", "planning.delta", "planning.completed" ]
  plans in the first run: 1
  plans in the continued run: 2
  cancelled run: AgentCancelledError: The run was cancelled
```

**What to look for:** the plan is observable and survives continuation, but there is **no seam
that lets a caller rewrite or approve a plan before the next action** — the programmatic
equivalent of upstream's interactive review is missing. The cancellation is the run signal,
not a plan-specific callback.

**Substituted / not covered:** the model and executor are scripted doubles because the example
needs two runs on one agent; the planning pass itself is the real loop's.

**Re-run:** `pnpm demo:plan-customization` · test: `test/plan-customization.test.ts`.

---

## Re-running and troubleshooting

- **`tsx: not found` / `Cannot find module`** — run `pnpm install` at the repository root
  first; the demos execute TypeScript directly with `tsx`, which the example declares as a
  devDependency.
- **A demo prints different timings or run ids** — expected: only fixed data is fixed; the
  clock and ids are per run. The token counts, step counts and answers are deterministic.
- **"This QuickJS executor has been disposed; one instance serves one run."** — the documented
  one-run-only contract. An agent that must run twice needs a fresh executor; example 7 shows
  this on purpose and the report records the ergonomics (task T-87).
- **Verify the recreations, not the prose** — `pnpm vitest run --project
example-upstream-parity` runs the 25 assertions; `pnpm demo` runs the transcript. Both
  should be green before trusting a change.

The mapping from evidence to claims, the scorecard and the open gaps live in
[docs/reports/2026-12-04-example-parity.md](../../docs/reports/2026-12-04-example-parity.md).
The implementation notes and per-file layout are in [README.md](./README.md).
