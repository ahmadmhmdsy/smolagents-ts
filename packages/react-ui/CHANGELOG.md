# @smolagents-ts/react-ui

## 0.2.2

### Patch Changes

- Updated dependencies [405b0e5]
  - @smolagents-ts/core@0.4.0
  - @smolagents-ts/react@0.4.0

## 0.2.1

### Patch Changes

- Updated dependencies [23a1239]
- Updated dependencies [1fd5c17]
  - @smolagents-ts/core@0.3.0
  - @smolagents-ts/react@0.3.0

## 0.2.0

### Minor Changes

- 50b018d: Multimodal input. `agent.run` takes a parts array of text, images and audio; a tool hands
  media to the model with `withAttachments`; and `ChatSurface` renders a message's image and
  audio parts, with a visible fallback for missing alt text. Memory holds media by reference
  behind a `MediaStore`, so bytes stay out of events, checkpoints and traces. `content` on
  `ChatMessage` widens to a string or parts: read it with `messageText`.
  `MODEL_ADAPTER_VERSION` is now 2, and version 1 adapters keep working through a shim that
  refuses media.

### Patch Changes

- ecd8d52: Keep a long tool-output line inside its card. The styled inspector's tool-call list sized its one
  grid column `auto`, so an unbroken line in a tool's output widened the step card, and the page with
  it, past the viewport. The column is now `minmax(0, 1fr)`, and the output scrolls inside its `pre`.
- Updated dependencies [0c1e6d8]
- Updated dependencies [50b018d]
- Updated dependencies [0c1e6d8]
  - @smolagents-ts/core@0.2.0
  - @smolagents-ts/react@0.2.0

## 0.1.0

### Minor Changes

- 458715a: Add the copy-in styled layer over the L4 patterns and the L3 primitives.

  `@smolagents-ts/react-ui` wraps the headless components from
  `@smolagents-ts/react`, adding a `.smol-*` class per wrapper and forwarding
  props untouched. It ships a plain `styles.css` that a consumer copies into a
  stylesheet it owns. React is its only peer.
