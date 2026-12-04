# @smolagents-ts/react

The L2 hooks and the L3 headless primitives that render an `AgentSession`:
`AgentRun` with `Status`, `Steps`, `Cancel` and `FinalAnswer`, and `AgentStep`
with its seven leaves. Nothing is styled. React and react-dom are its only
peers, both optional, so install the version your app already uses.

## Install the facade, not this package

`@smolagents-ts/react` is public because the facade's declarations name it.
The facade is the documented entry point, and this package is not it.

    npm install smolagents-ts

## Documentation

- [Run it in a browser with QuickJS](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/docs/guides/browser-and-quickjs.md)
  — the React layer over a run, in the page.
- [The browser example](https://github.com/ahmadmhmdsy/smolagents-ts/tree/main/examples/vite-app) — `AgentRun`,
  `RunInspector`, a live-model mode, run by the gate.
- [Guides index](https://github.com/ahmadmhmdsy/smolagents-ts/tree/main/docs/guides).

The declarations this package publishes under `dist/` are the API reference
until the generated one is published. The published site is
https://ahmadmhmdsy.github.io/smolagents-ts/ Its boundary is
[`rules/components/react.md`](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/rules/components/react.md).

## Licence

Apache-2.0; see `NOTICE`. Unofficial, and not affiliated with Hugging Face.
