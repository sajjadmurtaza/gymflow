import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    coverage: {
      provider: "v8",
      reporter: ["text"],
      include: [
        "src/engines/**/*.ts",
        "src/i18n/index.ts",
        "src/i18n/locales.ts",
        "src/i18n/dictionaries.ts",
        "src/i18n/guide.ts",
        "src/i18n/flow.ts",
        "src/i18n/client.ts",
        "src/lib/**/*.ts",
        "src/services/**/*.ts",
        "src/middleware.ts",
        "src/db/index.ts",
      ],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
});
