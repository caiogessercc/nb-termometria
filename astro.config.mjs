import { defineConfig } from "astro/config";
import { DEFAULT_LOCALE, LOCALES } from "./src/i18n/locales.ts";

export default defineConfig({
    site: "https://nb-termometria.pages.dev",
    output: "static",
    trailingSlash: "always",
    compressHTML: false,
    i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: [...LOCALES],
        routing: { prefixDefaultLocale: false },
    },
    build: {
        format: "directory",
        inlineStylesheets: "never",
    },
    vite: {
        build: {
            assetsInlineLimit: 0,
        },
    },
    devToolbar: { enabled: false },
});
