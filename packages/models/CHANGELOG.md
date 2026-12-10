# @smolagents-ts/models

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

- c377590: Local runtime presets over `OpenAICompatibleModel`: `ollamaModel`, `lmStudioModel`,
  `llamaCppModel` and `vllmModel`. Each defaults to its runtime's local address, needs no key, and
  reports only the capabilities the runtime gives without extra flags. They start no process.
- 50b018d: Multimodal input. `agent.run` takes a parts array of text, images and audio; a tool hands
  media to the model with `withAttachments`; and `ChatSurface` renders a message's image and
  audio parts, with a visible fallback for missing alt text. Memory holds media by reference
  behind a `MediaStore`, so bytes stay out of events, checkpoints and traces. `content` on
  `ChatMessage` widens to a string or parts: read it with `messageText`.
  `MODEL_ADAPTER_VERSION` is now 2, and version 1 adapters keep working through a shim that
  refuses media.
- a0659b8: `FallbackModel` wraps an ordered list of models and moves to the next one on a failure a retry
  could fix: a network error, a timeout, or HTTP 408, 409, 429 or 5xx. It does not move on another
  4xx or an abort, and never after a stream has yielded a chunk. Its capabilities are the
  intersection of its members', and `onFallback` reports each move. The default rule is exported as
  `isRetryableModelError`.

### Patch Changes

- 0c1e6d8: Fix two Gemini-only defects: tool schemas now travel as parametersJsonSchema, and the thoughtSignature is replayed on tool calls. Also price Gemini runs instead of reporting zero cost.
- Updated dependencies [0c1e6d8]
- Updated dependencies [50b018d]
- Updated dependencies [0c1e6d8]
  - @smolagents-ts/core@0.2.0

## 0.1.0

### Minor Changes

- The first release of the adapters: an OpenAI-compatible client, Anthropic's Messages API
  with its `tool_use` and `tool_result` blocks and named stream events, Gemini's
  `generateContent` with its `alt=sse` stream, the Hugging Face Inference Providers router,
  and a model a caller defines with functions. All five are exported from the package
  barrel, each sits behind the core's `Model` interface, and the core imports none of them.

### Patch Changes

- Updated dependencies [5b0499b]
- Updated dependencies [4e058d8]
- Updated dependencies [d684e3e]
- Updated dependencies
  - @smolagents-ts/core@0.1.0
