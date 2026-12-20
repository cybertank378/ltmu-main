import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: [
      "src/**/*.spec.ts",
      "src/**/*.spec.tsx",
      "tests/**/*.test.ts",
      "tests/**/*.spec.ts",
    ],
    exclude: ["node_modules", ".next", "dist", "build", "src/shared-ui"],
    clearMocks: true,
    restoreMocks: true,
  },
});
