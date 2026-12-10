# @smolagents-ts/exec-pyodide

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

- 02ef31d: Add `PyodideWorkerExecutor` (decision 0041): the same Pyodide executor, run in a worker the host
  terminates at a step's deadline or on an abort, so even a synchronous `while True: pass` ends with
  the usual timeout or cancellation error. It reports `capabilities.cpuTimeLimitMs` (default 30,000)
  because termination enforces it. A stop loses the guest's globals and the next step starts a fresh
  worker; tool calls are message round trips to the host, where the tools run. The worker script
  ships as `dist/pyodide-worker.js`; on Node it is a `worker_threads` worker, in a browser a module
  `Worker`, and `workerUrl` or `createWorker` replaces it. `PyodideExecutor` is unchanged and stays
  the default.

### Patch Changes

- Updated dependencies [0c1e6d8]
- Updated dependencies [50b018d]
- Updated dependencies [0c1e6d8]
  - @smolagents-ts/core@0.2.0

## 0.1.0

### Minor Changes

- a27cfe2: Add the Pyodide-backed Python executor.

  `@smolagents-ts/exec-pyodide` satisfies the core `CodeExecutor` seam for
  `language: "python"`, running agent-authored Python in an in-process
  Pyodide-WASM runtime on Node and in the browser, with an injectable loader, a
  host tool bridge and upstream's import allow-list.
