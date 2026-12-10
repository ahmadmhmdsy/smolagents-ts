# @smolagents-ts/models-gateway

## 0.2.2

### Patch Changes

- Updated dependencies [405b0e5]
  - @smolagents-ts/core@0.4.0
  - @smolagents-ts/models@0.4.0

## 0.2.1

### Patch Changes

- Updated dependencies [23a1239]
- Updated dependencies [1fd5c17]
  - @smolagents-ts/core@0.3.0
  - @smolagents-ts/models@0.3.0

## 0.2.0

### Minor Changes

- 07478fb: New package: a model reached through an OpenAI-compatible AI gateway such as OmniRoute (decision
  0040). `GatewayModel` composes `OpenAICompatibleModel` and reads the gateway's response headers
  through its injected `fetch`, reporting the serving provider, cost, cache result, fallback count
  and routing decision through `onResponse`, once per completed request, with no state kept on the
  model. `listGatewayModels` reads the gateway's `GET /models`. Tool calls are off until the caller
  pins a tool-capable id. Isomorphic: it depends on the core and the models package alone.

### Patch Changes

- Updated dependencies [0c1e6d8]
- Updated dependencies [c377590]
- Updated dependencies [50b018d]
- Updated dependencies [0c1e6d8]
- Updated dependencies [a0659b8]
  - @smolagents-ts/core@0.2.0
  - @smolagents-ts/models@0.2.0
