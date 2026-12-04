import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      // The design's coverage floor names core (design section 12): measure that entry, not every
      // package, so the number stays comparable across releases. Vitest resolves the pattern against
      // the root of the project being measured, so this reads "every source file of core".
      include: ["src/**/*.ts"],
      reporter: ["text", "json-summary"],
      reportsDirectory: "coverage",
    },
    // Point at each project's own config, never at its directory: a glob over a
    // directory also matches the loose files beside the projects -- `examples/README.md`
    // is one -- and vitest refuses to start when a match is not a project.
    projects: [
      "packages/*/vitest.config.ts",
      "examples/*/vitest.config.ts",
      "apps/*/vitest.config.ts",
    ],
  },
});
