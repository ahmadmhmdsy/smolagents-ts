# @smolagents-ts/exec-quickjs

The default `CodeExecutor`: agent-authored JavaScript in a QuickJS-WASM realm,
with the async tool-call bridge that lets a guest program call a host tool. One
instance serves one run, and its realm is reused across the run's steps;
`createQuickJSExecutorFactory` builds a fresh instance for every run, so an
agent can run again without being rebuilt.

## Install the facade, not this package

This package is published beside the facade, which depends on it for its
executor.
Installing it alone is not a supported path; the facade is the entry point.

    npm install smolagents-ts

## Documentation

- [Run it in a browser with QuickJS](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/docs/guides/browser-and-quickjs.md)
  — the sandbox in a page, what crosses it, and what it is not.
- [Build your first agent](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/docs/guides/first-agent.md) — the same
  executor in Node, driven step by step.
- [Guides index](https://github.com/ahmadmhmdsy/smolagents-ts/tree/main/docs/guides).

The declarations this package publishes under `dist/` are the API reference
until the generated one is published. The published site is
https://ahmadmhmdsy.github.io/smolagents-ts/ Its hazards are
[`rules/components/exec-quickjs.md`](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/rules/components/exec-quickjs.md).

## Licence

Apache-2.0; see `NOTICE`. Unofficial, and not affiliated with Hugging Face.
