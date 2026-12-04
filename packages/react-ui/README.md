# @smolagents-ts/react-ui

The copy-in styled layer over `@smolagents-ts/react`: one wrapper per pattern
and leaf that adds a `.smol-*` class and forwards props, plus a plain
stylesheet. React is its only peer.

## Install

This package is not carried by the facade. Install it beside the facade, and
install React yourself: it is an optional peer here.

    npm install smolagents-ts @smolagents-ts/react-ui react react-dom

## The stylesheet is yours

`dist/styles.css` is plain CSS text, not a runtime. The package ships it in
the tarball but never imports it, so nothing applies it for you: copy it into a
stylesheet you own and edit it there. No Tailwind, no CSS-in-JS, no build-time
framework.

## Documentation

- [Run it in a browser with QuickJS](https://github.com/ahmadmhmdsy/smolagents-ts/blob/main/docs/guides/browser-and-quickjs.md)
  — the headless layer this package wraps.
- [The browser example](https://github.com/ahmadmhmdsy/smolagents-ts/tree/main/examples/vite-app) — both layers in one
  page.
- [Guides index](https://github.com/ahmadmhmdsy/smolagents-ts/tree/main/docs/guides).

The declarations this package publishes under `dist/` are the API reference
until the generated one is published. The published site is
https://ahmadmhmdsy.github.io/smolagents-ts/

## Licence

Apache-2.0; see `NOTICE`. Unofficial, and not affiliated with Hugging Face.
