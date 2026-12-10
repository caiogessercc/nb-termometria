import js from "@eslint/js";
import globals from "globals";

export default [
    {
        ignores: [
            "node_modules/",
            "dist/",
            ".astro/",
            "coverage/",
            "playwright-report/",
            "test-results/",
            ".lighthouseci/",
        ],
    },
    js.configs.recommended,
    {
        linterOptions: { reportUnusedDisableDirectives: "error" },
        rules: {
            eqeqeq: ["error", "always"],
            "no-var": "error",
            "prefer-const": "error",
        },
    },
    {
        files: ["public/js/**/*.js"],
        languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.browser },
    },
    {
        files: ["tests/**/*.js", "e2e/**/*.js", "*.config.{js,mjs}"],
        languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.node },
    },
];
