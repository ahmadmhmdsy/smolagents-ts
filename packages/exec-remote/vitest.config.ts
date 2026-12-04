import { fileURLToPath } from "node:url";
import { defineProject } from "vitest/config";

export default defineProject({
  test: {
    name: "exec-remote",
    // One file per backend. The process suite spawns a real interpreter, the Docker suite a
    // loopback HTTP/WebSocket server and an injected Engine API double, and the E2B suite a
    // doubled vendor client: no daemon and no credential is reached, so fileParallelism is
    // safe to leave at its default.
    // The default 5 s per test covers a Python child start on an idle host but not while the
    // whole workspace is testing; the 2026-12-04 gate failed one shim test on exactly that.
    testTimeout: 20_000,
    hookTimeout: 20_000,
  },
  resolve: {
    // Resolve core to its source, because the gate runs this project before any build exists:
    // the workspace link in node_modules points at a dist/ that is not there yet.
    alias: {
      "@smolagents-ts/core": fileURLToPath(new URL("../core/src/index.ts", import.meta.url)),
    },
  },
});
