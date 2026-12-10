export default {
    extends: ["stylelint-config-standard"],
    plugins: ["stylelint-declaration-strict-value"],
    ignoreFiles: [
        "node_modules/**",
        "dist/**",
        "coverage/**",
        "playwright-report/**",
        "test-results/**",
    ],
    rules: {
        "selector-class-pattern": [
            "^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$",
            { message: "Use BEM em kebab-case: bloco, bloco__elemento ou bloco--modificador." },
        ],
        "property-no-vendor-prefix": [true, { ignoreProperties: ["-webkit-text-size-adjust"] }],
        "media-feature-range-notation": "prefix",
        "value-keyword-case": [
            "lower",
            { camelCaseSvgKeywords: false, ignoreKeywords: ["Roboto", "Arial", "Consolas"] },
        ],
        "scale-unlimited/declaration-strict-value": [
            ["/color$/", "fill", "stroke"],
            {
                ignoreValues: [
                    "currentColor",
                    "currentcolor",
                    "transparent",
                    "inherit",
                    "initial",
                    "unset",
                    "none",
                ],
                message: "Use um token de variables.css (var(--...)) em vez de um valor fixo.",
            },
        ],
    },
    overrides: [
        {
            files: ["public/css/base/variables.css"],
            rules: { "scale-unlimited/declaration-strict-value": null },
        },
    ],
};
