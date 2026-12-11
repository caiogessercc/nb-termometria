import js from "@eslint/js";
import globals from "globals";
import astro from "eslint-plugin-astro";
import tseslint from "typescript-eslint";

const typescriptConfigs = [
    ...tseslint.configs.strictTypeChecked,
    ...tseslint.configs.stylisticTypeChecked,
].map((config) => ({ ...config, files: ["**/*.ts"] }));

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
    ...typescriptConfigs,
    {
        files: ["**/*.ts"],
        languageOptions: {
            parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
        },
        rules: {
            "@typescript-eslint/consistent-type-imports": "error",
            "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
        },
    },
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
