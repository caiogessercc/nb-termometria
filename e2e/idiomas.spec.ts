import { getDictionary } from "../src/i18n/dictionary.ts";
import { expect, test } from "./fixtures.ts";

const SITE = "https://nb-termometria.pages.dev";

const HOME = [
    { path: "/", lang: "pt-BR", titulo: "Termometria para silos e armazéns de grãos" },
    { path: "/en/", lang: "en", titulo: "Temperature monitoring for grain silos and warehouses" },
    { path: "/de/", lang: "de", titulo: "Temperaturmessung für Getreidesilos und Getreidelager" },
] as const;

const SOBRE = [
    { path: "/sobre/", lang: "pt-BR", titulo: "Sobre a NB Termometria" },
    { path: "/en/sobre/", lang: "en", titulo: "About NB Termometria" },
    { path: "/de/sobre/", lang: "de", titulo: "Über NB Termometria" },
] as const;

for (const { path, lang, titulo } of HOME) {
    test(`Home em ${lang}: idioma, título e alternativas`, async ({ page }) => {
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
            `${SITE}/`,
        );
    });
}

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

test.describe("detecção do idioma pelo navegador", () => {
    test.describe("navegador em inglês", () => {
        test.use({ locale: "en-US" });

        test("leva a Home para /en/", async ({ page }) => {
            await page.goto("/");

            await expect(page).toHaveURL("/en/");
            await expect(page.locator("html")).toHaveAttribute("lang", "en");
        });

        test("decide uma vez por sessão: voltar a / não redireciona de novo", async ({ page }) => {
            await page.goto("/");
            await expect(page).toHaveURL("/en/");

            await page.goto("/");
            await page.waitForLoadState("load");
            await expect(page).toHaveURL("/");
            await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
        });

        test("não redireciona as outras páginas", async ({ page }) => {
            await page.goto("/sobre/");
            await page.waitForLoadState("load");

            await expect(page).toHaveURL("/sobre/");
        });
    });

    test.describe("navegador em alemão", () => {
        test.use({ locale: "de-DE" });

        test("leva a Home para /de/", async ({ page }) => {
            await page.goto("/");

            await expect(page).toHaveURL("/de/");
            await expect(page.locator("html")).toHaveAttribute("lang", "de");
        });
    });

    test.describe("navegador em português", () => {
        test.use({ locale: "pt-BR" });

        test("mantém a Home em português", async ({ page }) => {
            await page.goto("/");
            await page.waitForLoadState("load");

            await expect(page).toHaveURL("/");
        });
    });

    test.describe("navegador em um idioma que o site não tem", () => {
        test.use({ locale: "fr-FR" });

        test("mantém a Home em português", async ({ page }) => {
            await page.goto("/");
            await page.waitForLoadState("load");

            await expect(page).toHaveURL("/");
        });
    });

    test.describe("sem JavaScript", () => {
        test.use({ locale: "en-US", javaScriptEnabled: false });

        test("a Home em português continua sendo servida", async ({ page }) => {
            await page.goto("/");

            await expect(page).toHaveURL("/");
            await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
        });
    });
});
