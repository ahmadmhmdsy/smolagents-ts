# @smolagents-ts/tools

The default tools and the collection that assembles them, each built with the
core's `tool()` helper and a Zod input schema, so a model sees a typed name,
a description and a JSON schema.

## Install the facade, not this package

The facade re-exports this package, and that is the only reason it is on the
registry.
It is not the documented entry point; the facade is.

    npm install smolagents-ts

## Documentation

- [Build your first agent](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/docs/guides/first-agent.md) — declaring
  a tool with `tool()` and a zod schema, which is the same contract these use.
- [A tool-calling example](https://github.com/ahmadmhmdsy/smolagents-ts/tree/main/examples/tool-calling) — the same
  tools driven as JSON calls instead of code.
- [Guides index](https://github.com/ahmadmhmdsy/smolagents-ts/tree/main/docs/guides).

The declarations this package publishes under `dist/` are the API reference
until the generated one is published. The published site is
https://ahmadmhmdsy.github.io/smolagents-ts/ Its boundary is
[`rules/components/tools.md`](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/rules/components/tools.md).

## Licence

Apache-2.0; see `NOTICE`. Unofficial, and not affiliated with Hugging Face.
