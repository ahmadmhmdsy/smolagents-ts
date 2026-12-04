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
      // Enforced since decision 0047 (2026-12-04). Measured on the 0.2.0 line:
      // 90.27 / 81.90 / 94.64 / 91.45; the floors sit about a point below so an
      // ordinary change lands and a real regression fails.
      thresholds: {
        statements: 89,
        branches: 80,
        functions: 93,
        lines: 90,
      },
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
