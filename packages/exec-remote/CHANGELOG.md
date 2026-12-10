# @smolagents-ts/exec-remote

## 0.1.3

### Patch Changes

- Updated dependencies [405b0e5]
  - @smolagents-ts/core@0.4.0

## 0.1.2

### Patch Changes

- 9d8e587: Fix the E2B backend's guest-output handling: the vendor's stream callbacks deliver chunks, not lines, so two lines could arrive in one chunk or a frame be split across chunks and be lost. The backend now buffers and splits chunks before parsing frames.
- Updated dependencies [23a1239]
- Updated dependencies [1fd5c17]
  - @smolagents-ts/core@0.3.0

## 0.1.1

### Patch Changes

- Updated dependencies [0c1e6d8]
- Updated dependencies [50b018d]
- Updated dependencies [0c1e6d8]
  - @smolagents-ts/core@0.2.0

## 0.1.0

### Minor Changes

- Harden the remote sandbox backends and the frame protocol: a per-run frame nonce, an unprivileged, capability-free, read-only Docker guest with a CPU cap and a noexec `/tmp`, a base image pinned by digest, and a forced stop that does not wait out a grace period the guest ignores.

- 7c65fe8: Add the remote Python executor backends.

  `@smolagents-ts/exec-remote` satisfies the core `CodeExecutor` seam for
  `language: "python"` over three backends: a local child process behind
  `/process`, a Docker-hosted Jupyter Kernel Gateway behind `/docker`, and an
  E2B sandbox behind `/e2b`. The two vendor clients are optional peers, never
  regular dependencies.
