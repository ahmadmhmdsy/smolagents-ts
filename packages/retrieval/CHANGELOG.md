# @smolagents-ts/retrieval

## 0.2.2

### Patch Changes

- Updated dependencies [405b0e5]
  - @smolagents-ts/core@0.4.0

## 0.2.1

### Patch Changes

- Updated dependencies [23a1239]
- Updated dependencies [1fd5c17]
  - @smolagents-ts/core@0.3.0

## 0.2.0

### Minor Changes

- 390544e: New package: retrieval with no change to the agent. `Retriever` embeds passages into a
  `VectorStore` and hands the best matches to a model either inside the task (`augment`) or as a
  tool (`asTool`). Ships `InMemoryVectorStore`, a dependency-free `hashingEmbedder`, and
  `openAICompatibleEmbedder` for any OpenAI-compatible `/embeddings` endpoint, local runtimes
  included. Isomorphic: it depends on the core and zod alone.

### Patch Changes

- Updated dependencies [0c1e6d8]
- Updated dependencies [50b018d]
- Updated dependencies [0c1e6d8]
  - @smolagents-ts/core@0.2.0
