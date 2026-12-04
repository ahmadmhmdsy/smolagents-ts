# @smolagents-ts/core

The runtime: the agent loop, its memory and steps, the event stream, the typed
errors, the prompt templates, the tool, executor and model interfaces,
`AgentSession`, middleware and the Monitor. It is isomorphic by contract and
imports no Node builtin, no DOM and no React.

## Install the facade, not this package

This package is on the registry because the `smolagents-ts` facade's
declarations name it.
It is not the documented entry point, and installing it alone is not a
supported path.

    npm install smolagents-ts

## Documentation

- [Build your first agent](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/docs/guides/first-agent.md) — install,
  a tool, a scripted model, the typed steps.
- [Run durably and resume](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/docs/guides/durable-run-and-resume.md)
  — the store seam, a parked approval, a second process.
- [Where behaviour belongs](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/docs/guides/where-behaviour-belongs.md)
  — a model wrapper, a plugin, a tool, an executor, a store, middleware or a
  listener.
- [Guides index](https://github.com/ahmadmhmdsy/smolagents-ts/tree/main/docs/guides).

The declarations this package publishes under `dist/` are the API reference
until the generated one is published. The published site is
https://ahmadmhmdsy.github.io/smolagents-ts/ Its design record is
[`docs/design/2026-10-12-smolagents-ts-v1-design.md`](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/docs/design/2026-10-12-smolagents-ts-v1-design.md).

## Licence

Apache-2.0; see `NOTICE`. Unofficial, and not affiliated with Hugging Face.
