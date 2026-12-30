import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
    globals: true,
    coverage: {
      provider: "v8",
    
      reporter: [
        "text",
        "html",
        "json-summary",
      ],
    
      reportsDirectory: "./coverage",
    
      include: [
        "features/discover/**/*.{ts,tsx}",
        "app/api/discover/route.ts",
      ],
    
      exclude: [
        "**/test/**",
        "**/tests/**",
        "**/__tests__/**",
        "**/*.test.{ts,tsx}",
        "**/*.spec.{ts,tsx}",
        "**/*.d.ts",
      ],
    },
  },

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      "server-only": path.resolve(
        __dirname,
        "test/mocks/server-only.ts"
      ),
    },
  },
});