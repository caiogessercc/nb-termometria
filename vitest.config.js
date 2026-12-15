import { defineConfig } from "vitest/config";

export default defineConfig({
    publicDir: false,
    test: {
        environment: "node",
        include: ["tests/**/*.test.ts"],
        coverage: {
            provider: "v8",
            include: ["src/scripts/**/*.ts"],
            reporter: ["text", "html"],
            thresholds: {
                statements: 35,
                branches: 40,
                functions: 43,
                lines: 35,
                "src/scripts/utils/**": { statements: 85, branches: 81, functions: 89, lines: 85 },
                "src/scripts/booking/**": {
                    statements: 42,
                    branches: 46,
                    functions: 55,
                    lines: 42,
                },
            },
        },
    },
});
