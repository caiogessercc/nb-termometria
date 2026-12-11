import { defineConfig } from "astro/config";

export default defineConfig({
    site: "https://nb-termometria.pages.dev",
    output: "static",
    trailingSlash: "always",
    compressHTML: false,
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
