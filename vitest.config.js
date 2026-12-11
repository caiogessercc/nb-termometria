import { defineConfig } from "vitest/config";

export default defineConfig({
    publicDir: false,
    test: {
        environment: "node",
        include: ["tests/**/*.test.{js,ts}"],
        coverage: {
            provider: "v8",
            include: ["src/scripts/**/*.ts"],
            reporter: ["text", "html"],
            thresholds: {
                statements: 27,
                branches: 36,
                functions: 29,
                lines: 27,
                "src/scripts/utils/**": { statements: 80, branches: 77, functions: 82, lines: 80 },
                "src/scripts/booking/**": {
                    statements: 44,
                    branches: 44,
                    functions: 55,
                    lines: 44,
                },
            },
        },
    },
});
