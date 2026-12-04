# Guide — build your first agent

**Contract**

- **Role:** the smallest complete run: one install, one tool, one agent, one real sandbox, and the answer read back from the result.
- **Mutability:** rewrite in place.
- **Read when:** you have not run this library yet, or you are checking what a first run costs in moving parts.
- **Update when:** the facade's install line, `CodeAgent`'s options, or the executor's disposal contract change.

- **Tested by:** [`examples/node-script/test/example.test.ts`](../../examples/node-script/test/example.test.ts), which runs the program quoted below and expects `Hello, world!`. The program is [`examples/node-script/index.mjs`](../../examples/node-script/index.mjs).
- **Last checked against the code:** 2026-12-04.

## The short answer

A run needs four things, and then one cleanup.

| piece    | what it is                                                   | in this guide                                                       |
| -------- | ------------------------------------------------------------ | ------------------------------------------------------------------- |
| model    | a `Model` adapter: turns messages into a reply               | `MockModel`, a scripted double, so no key and no network are needed |
| executor | where a `CodeAgent`'s program runs                           | `QuickJSExecutor`, the real QuickJS-WASM sandbox                    |
| tools    | functions the program may call, each with a Zod input schema | `greet`                                                             |
| agent    | the loop that asks, executes, observes and repeats           | `CodeAgent`                                                         |

`agent.run(task)` resolves with the run's result, and `result.output` is the answer. One
executor serves one run: call `dispose()` in a `finally`, even when the run threw.

## Install

    npm install smolagents-ts zod

Node 22.12 or newer. The facade carries the loop, the executor, the testing doubles and the
tool contract, so one install is enough for the program below
([decision 0014](../09-decisions/0014-internal-packages-stay-implementation.md) keeps the
scoped packages implementation detail).

## The smallest complete program

From `examples/node-script/index.mjs`:

```ts
import { CODE_FENCE, CodeAgent, MockModel, tool } from "smolagents-ts";
import { QuickJSExecutor } from "smolagents-ts/exec/quickjs";
import { z } from "zod";

const greet = tool({
  name: "greet",
  description: "Greet one person by name.",
  inputSchema: z.object({ name: z.string() }),
  execute: ({ name }) => "Hello, " + name + "!",
});

const program = ['const message = await greet({ name: "world" });', "final_answer(message);"].join(
  "\n",
);

const model = new MockModel([
  "Thought: greet the caller, then answer with the greeting.\nCode:\n" +
    CODE_FENCE +
    "\n" +
    program +
    "\n" +
    CODE_FENCE,
]);

export async function main() {
  const executor = new QuickJSExecutor();
  try {
    const agent = new CodeAgent({ model, executor, tools: [greet] });
    const result = await agent.run("Greet the world.");
    return result.output;
  } finally {
    await executor.dispose();
  }
}
```

The example runs `main()` from the command line:

    node index.mjs

and prints the answer:

    Hello, world!

## What the run actually did

The model reply above is a thought and one fenced code block, which is what upstream's
`CodeAgent` asks a model for: the action is code, not a JSON tool call. `CodeAgent` parses
that block, hands the program to the executor, and the program runs inside the QuickJS realm.
`greet` crosses the sandbox boundary as an async function: the guest awaits it, the host runs
your `execute`, and its return value comes back into the guest. `final_answer(message)` ends
the step with that value, and the loop ends the run. `result.output` is the value the model
answered with.

Only the model is scripted. The executor, the bridge and the tool are the real ones, which is
why the test suite can run the same program in CI with no provider and no key.

## Put a real model behind it

`CodeAgent` takes any `Model`; the shipped adapters live in `smolagents-ts/models`
(`HuggingFaceModel`, `OpenAICompatibleModel`, `GeminiModel`, `AnthropicModel`, and the
gateway adapter in `@smolagents-ts/models-gateway`). The adapter contract carries a version and
a deprecation window ([decision 0043](../09-decisions/0043-the-adapter-contract-version-carries-a-deprecation-window.md)).
For a live provider smoke check, follow
[the live-provider runbook](../10-runbooks/live-provider-smoke.md); the CLI already maps the
upstream model names onto these adapters.

## Limits

- `MockModel` is a test double, not a fallback: it replays the turns it was given and throws
  when asked for another. A real run needs a provider adapter.
- The executor runs JavaScript. Upstream's Python code-as-action is a different executor
  (`@smolagents-ts/exec-pyodide`); `QuickJSExecutor` cannot run Python.
- Nothing here survives the process. To park on an approval or continue a run in another
  process, read [durable runs](durable-run-and-resume.md).
- Retries, budgets, hooks and event listeners are not part of a first run; they are seams,
  and [where behaviour belongs](where-behaviour-belongs.md) decides which one you want.

## Next step

[Make the run durable and resume it](durable-run-and-resume.md), then
[run it in a browser](browser-and-quickjs.md).
