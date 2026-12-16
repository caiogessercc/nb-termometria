import { getDictionary } from "../src/i18n/dictionary.ts";
import { expect, test } from "./fixtures.ts";

const SITE = "https://nb-termometria.pages.dev";

const SOBRE = [
    { path: "/sobre/", lang: "pt-BR", titulo: "Sobre a NB Termometria" },
    { path: "/en/sobre/", lang: "en", titulo: "About NB Termometria" },
    { path: "/de/sobre/", lang: "de", titulo: "Über NB Termometria" },
] as const;

for (const { path, lang, titulo } of SOBRE) {
    test(`Sobre em ${lang}: idioma, título e alternativas`, async ({ page }) => {
        await page.goto(path);

        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(titulo);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            "href",
            `${SITE}${path}`,
        );
        await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);
        await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
            "href",
            `${SITE}/sobre/`,
        );
    });
}

test("página só em português não declara alternativas", async ({ page }) => {
    await page.goto("/produtos/");

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
});

test("em inglês, o menu aponta para o português nas páginas ainda não traduzidas", async ({
    page,
}) => {
    const { nav } = getDictionary("en");
    await page.goto("/en/sobre/");

    const menu = page.locator("header.header nav");
    await expect(menu.locator("a", { hasText: nav.sobre })).toHaveAttribute("href", "/en/sobre/");
    await expect(menu.locator("a", { hasText: nav.produtos })).toHaveAttribute(
        "href",
        "/produtos/",
    );
});
