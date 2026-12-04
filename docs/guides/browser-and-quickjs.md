# Guide — run a CodeAgent in a browser

**Contract**

- **Role:** a `CodeAgent` whose programs run in a real sandbox in a page, its run rendered with
  React, and the two things a browser changes: the engine must stay out of the dev server's
  dependency pre-bundle, and the model's key must never enter the bundle.
- **Mutability:** rewrite in place.
- **Read when:** you are putting an agent behind a browser build, or every run dies on its
  first step in the dev server.
- **Update when:** the executor's browser contract, the React surface, or the Vite workaround
  changes.

- **Tested by:** [`examples/vite-app/test/app.test.tsx`](../../examples/vite-app/test/app.test.tsx),
  which renders the page and waits for both steps, and
  [`examples/vite-app/test/resolution.test.ts`](../../examples/vite-app/test/resolution.test.ts),
  which fails if the engine is pre-bundled. The code below comes from
  [`examples/vite-app/src/agent.ts`](../../examples/vite-app/src/agent.ts),
  [`examples/vite-app/src/App.tsx`](../../examples/vite-app/src/App.tsx) and
  [`examples/vite-app/vite.config.ts`](../../examples/vite-app/vite.config.ts).
- **Last checked against the code:** 2026-12-04.

## The short answer

The run is the Node one: the same `CodeAgent`, the same `QuickJSExecutor` (QuickJS compiled
to WASM, so it runs in a page), and the same tools. Two things change.

1. **Keep the engine out of Vite's dependency pre-bundle.** `@jitl/quickjs-wasmfile-release-sync`
   locates its binary with `new URL("emscripten-module.wasm", import.meta.url)`. Pre-bundling
   moves that module into `node_modules/.vite/deps`, where the relative URL names a file the
   dev server does not have: it answers with `index.html`, the browser refuses the "wasm" as
   HTML, and every run dies on its first step.
2. **Do not ship a provider key to the page.** Anything in a browser bundle is public. The
   page calls its own origin and the server attaches the key, which is what the example's dev
   proxy does; or the page uses a scripted model and needs no provider at all.

## Install

    npm install smolagents-ts zod react react-dom
    npm install @smolagents-ts/react-ui

The first line is the run and the headless React primitives; the second is optional and only
provides the styled layers used below.

## The run

From `examples/vite-app/src/agent.ts`, with its `add` tool left out because only the live
mode uses it:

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

const turn = (thought: string, program: string): string =>
  ["Thought: " + thought, "Code:", CODE_FENCE, program, CODE_FENCE].join("\n");

export function createDemoRun() {
  const executor = new QuickJSExecutor();
  const model = new MockModel([
    turn(
      "call the tool, then read the greeting back from the log.",
      ['const greeting = await greet({ name: "world" });', "console.log(greeting);"].join("\n"),
    ),
    turn("answer with the greeting from the last step.", "final_answer(greeting);"),
  ]);
  return { agent: new CodeAgent({ model, executor, tools: [greet] }), executor };
}
```

The realm is shared across the run's steps, so `greeting`, declared in the first program, is
still there in the second — that is why the answer can read a variable the model declared
earlier instead of copying a string.

## Render it

`@smolagents-ts/react` renders an agent's run as React components; `@smolagents-ts/react-ui`
wraps them with the styled layers. From `examples/vite-app/src/App.tsx`:

```tsx
<StyledRunInspector agent={demo.agent} task={task}>
  <StyledChatSurface disabledReason={NO_COMPOSER} />
</StyledRunInspector>
```

The inspector renders the run's steps, tool calls, logs and final answer, and the chat surface
reads the same run's conversation through it. One run, one host: a second inspector or a
primitive like `AgentRun` over the same agent would start a second session, and a scripted one
would exhaust its two turns.

## The dev-server workaround

From `examples/vite-app/vite.config.ts`:

```ts
optimizeDeps: { exclude: ["@jitl/quickjs-wasmfile-release-sync"] },
```

The exclusion is the whole fix. `vite build` rewrites the module's URL correctly and Node
loads it from disk, so only the dev server pre-bundle is affected — which is why the guard is a
test over this config and not a runtime test.

## Run it

From the repository:

    pnpm install
    pnpm --filter example-vite-app run dev

The scripted mode needs no key and no network: press the button and the page renders two action
steps, the `greet` call with its result, the greeting in the logs and as the observation, and
the final answer.

## The key never reaches the page

The example's live mode is the pattern to copy: the page calls `/api/gemini` on its own
origin, the dev server's proxy attaches `x-goog-api-key` from the root `.env` and forwards the
request, and the page is never given a credential. The proxy also refuses a request that is not
same-origin, because a keyed endpoint reachable from any page in the browser would be a key
someone else can spend. A static build has no proxy, so the page reports the live mode as
unavailable instead of failing at its first request.

## Limits

- The executor runs JavaScript in a WASM sandbox. It has no DOM, no network and no Node
  builtins; a tool is the only way out of it. For Python inside a page the executor is
  `@smolagents-ts/exec-pyodide`, not this one.
- One executor serves one run, so dispose it when the component unmounts. The example is not
  wrapped in React's `StrictMode` for that reason: its development double-invoke would dispose
  a realm a live run is still using.
- A realm is reused across the run's steps, so a second top-level `const` in a later program is
  a redeclaration error. The executor's prelude declares with `var` for this reason.
- This guide does not cover server-side rendering, workers or bundler setups other than Vite;
  the executor needs an environment where a `.wasm` binary can be fetched.
- The styled layers are one design; the primitives in `@smolagents-ts/react` are the stable
  surface, and `@smolagents-ts/react-ui` only adds classes around them.

## Next step

[Where behaviour belongs](where-behaviour-belongs.md), then the
[React package README](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/packages/react/README.md)
and the [React UI README](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/packages/react-ui/README.md).
