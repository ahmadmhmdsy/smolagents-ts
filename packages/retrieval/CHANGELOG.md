# @smolagents-ts/retrieval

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
