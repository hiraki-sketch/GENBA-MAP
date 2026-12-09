import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    projects: [
      {
        resolve: {
          tsconfigPaths: true,
        },
        test: {
          name: "unit",
          environment: "node",
          include: ["**/*.{test,spec}.{ts,tsx}"],
          exclude: [
            "**/*.integration.test.ts",
            "node_modules/**",
            ".next/**",
          ],
        },
      },
      {
        resolve: {
          tsconfigPaths: true,
        },
        test: {
          name: "integration",
          environment: "node",
          include: ["**/*.integration.test.ts"],
          setupFiles: ["./vitest.integration.setup.ts"],
          fileParallelism: false,
          exclude: ["node_modules/**", ".next/**"],
        },
      },
    ],
  },
});
