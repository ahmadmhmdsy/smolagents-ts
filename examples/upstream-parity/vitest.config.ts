import { fileURLToPath } from "node:url";
import { defineProject } from "vitest/config";

const at = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

// These recreations consume the published names, so the runner maps them to the sources the
// packages build from: the gate runs the tests before it builds.
export default defineProject({
  resolve: {
    alias: [
      { find: /^@smolagents-ts\/core$/, replacement: at("../../packages/core/src/index.ts") },
      { find: /^@smolagents-ts\/models$/, replacement: at("../../packages/models/src/index.ts") },
      { find: /^@smolagents-ts\/tools$/, replacement: at("../../packages/tools/src/index.ts") },
      {
        find: /^@smolagents-ts\/exec-quickjs$/,
        replacement: at("../../packages/exec-quickjs/src/index.ts"),
      },
      {
        find: /^@smolagents-ts\/exec-remote$/,
        replacement: at("../../packages/exec-remote/src/index.ts"),
      },
      {
        find: /^@smolagents-ts\/mcp\/stdio$/,
        replacement: at("../../packages/mcp/src/transports/stdio.ts"),
      },
      { find: /^@smolagents-ts\/mcp$/, replacement: at("../../packages/mcp/src/index.ts") },
      {
        find: /^@smolagents-ts\/retrieval$/,
        replacement: at("../../packages/retrieval/src/index.ts"),
      },
    ],
  },
  test: {
    name: "example-upstream-parity",
    testTimeout: 60_000,
  },
});
