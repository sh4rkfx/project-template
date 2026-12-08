import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".superpowers/**"],
    reporters: ["default", "json"],
    outputFile: { json: "test-results/vitest.json" },
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "json-summary"],
      reportsDirectory: "coverage",
      include: ["tools/**/*.ts", "src/**/*.ts"],
      exclude: ["**/*.test.ts", "**/__fixtures__/**"],
    },
  },
});
