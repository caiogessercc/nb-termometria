import js from "@eslint/js";
import globals from "globals";
import astro from "eslint-plugin-astro";
import tseslint from "typescript-eslint";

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
    ...tseslint.configs.recommended.map((config) => ({ ...config, files: ["**/*.ts"] })),
    ...astro.configs.recommended,
    {
        linterOptions: { reportUnusedDisableDirectives: "error" },
        rules: {
            eqeqeq: ["error", "always"],
            "no-var": "error",
            "prefer-const": "error",
        },
    },
    {
        files: ["src/scripts/**/*.js"],
        languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.browser },
    },
    {
        files: ["tests/**/*.js", "e2e/**/*.js", "*.config.{js,mjs}"],
        languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.node },
    },
];
