# @smolagents-ts/react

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

### Minor Changes

- 50b018d: Multimodal input. `agent.run` takes a parts array of text, images and audio; a tool hands
  media to the model with `withAttachments`; and `ChatSurface` renders a message's image and
  audio parts, with a visible fallback for missing alt text. Memory holds media by reference
  behind a `MediaStore`, so bytes stay out of events, checkpoints and traces. `content` on
  `ChatMessage` widens to a string or parts: read it with `messageText`.
  `MODEL_ADAPTER_VERSION` is now 2, and version 1 adapters keep working through a shim that
  refuses media.

### Patch Changes

- Updated dependencies [0c1e6d8]
- Updated dependencies [50b018d]
- Updated dependencies [0c1e6d8]
  - @smolagents-ts/core@0.2.0

## 0.1.0

### Minor Changes

- The first release of the React layer: the L2 hooks `useAgentSession`, `useAgentRun`,
  `useAgentEvent` and `useAgentRunSnapshot` subscribe to a live `AgentSession`; the L3
  `AgentRun` and `AgentStep` primitives render it headless, class-named, with an override
  slot per step kind; and the L4 `RunInspector` and `ChatSurface` patterns compose them
  into a whole view. Nothing is styled and React stays an optional peer.

### Patch Changes

- Updated dependencies [5b0499b]
- Updated dependencies [4e058d8]
- Updated dependencies [d684e3e]
- Updated dependencies
  - @smolagents-ts/core@0.1.0
