import { fileURLToPath } from "node:url";
import { defineProject } from "vitest/config";

export default defineProject({
  test: {
    name: "exec-pyodide",
    // One WASM runtime is about 13 MiB and the integration files each build a real
    // interpreter; running them in one worker keeps the cold start from happening
    // several times at once.
    fileParallelism: false,
    // The first Pyodide step pays the whole cold start (13.1 s measured on the
    // release host on 2026-12-04), which is far past Vitest's 5 s default.
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
  resolve: {
    // Resolve core to its source, because the gate runs this project before any build
    // exists: the workspace link in node_modules points at a dist/ that is not there yet.
    alias: {
      "@smolagents-ts/core": fileURLToPath(new URL("../core/src/index.ts", import.meta.url)),
    },
  },
});
