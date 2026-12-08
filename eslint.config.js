import js from "@eslint/js";
import globals from "globals";

export default [
    {
        ignores: ["node_modules/", "dist/", "coverage/", "playwright-report/", "test-results/"],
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
        files: ["js/**/*.js"],
        languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.browser },
    },
    {
        files: ["tests/**/*.js", "*.config.js"],
        languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.node },
    },
];
