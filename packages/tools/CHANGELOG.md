# @smolagents-ts/tools

## 0.4.0

### Patch Changes

- Updated dependencies [405b0e5]
  - @smolagents-ts/core@0.4.0

## 0.3.0

### Patch Changes

- Updated dependencies [23a1239]
- Updated dependencies [1fd5c17]
  - @smolagents-ts/core@0.3.0

## 0.2.0

### Patch Changes

- Updated dependencies [0c1e6d8]
- Updated dependencies [50b018d]
- Updated dependencies [0c1e6d8]
  - @smolagents-ts/core@0.2.0

## 0.1.0

### Minor Changes

- `visit_webpage` refuses private and local addresses, on the first URL and on every redirect, unless `allowPrivateNetwork` is set. HTML cleaning drops an unclosed `<script>`.

- The first release of the tool ecosystem: `ToolCollection` groups tools and converts them
  to the core's registry, `htmlToText` turns markup into text, and `userInputTool`,
  `duckDuckGoSearchTool` and `visitWebpageTool` are the defaults. Every default is built
  with the core's `tool()` and a Zod schema.

### Patch Changes

- Updated dependencies [5b0499b]
- Updated dependencies [4e058d8]
- Updated dependencies [d684e3e]
- Updated dependencies
  - @smolagents-ts/core@0.1.0
