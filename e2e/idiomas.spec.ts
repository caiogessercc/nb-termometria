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
    await page.goto("/contato/");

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
    await expect(menu.locator("a", { hasText: nav.contato })).toHaveAttribute("href", "/contato/");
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

const SLUGS = [
    "cabo-pendulo",
    "cabo-sensor-termopar-tipo-k",
    "termometro-digital-td4a",
    "sensor-de-nivel-rotativo",
    "termometria-thermo",
    "caixas-de-tomadas-inteligentes",
] as const;

const PRODUTOS = [
    {
        prefix: "",
        lang: "pt-BR",
        titulo: "Produtos de termometria para silos",
        sobre: "Sobre o produto",
        orcamento: "Solicitar orçamento",
        voltar: "Voltar aos produtos",
    },
    {
        prefix: "/en",
        lang: "en",
        titulo: "Temperature monitoring products for silos",
        sobre: "About the product",
        orcamento: "Request a quote",
        voltar: "Back to products",
    },
    {
        prefix: "/de",
        lang: "de",
        titulo: "Produkte zur Temperaturmessung für Silos",
        sobre: "Über das Produkt",
        orcamento: "Angebot anfragen",
        voltar: "Zurück zu den Produkten",
    },
] as const;

for (const { prefix, lang, titulo, sobre, orcamento, voltar } of PRODUTOS) {
    test(`Produtos em ${lang}: listagem`, async ({ page }) => {
        await page.goto(`${prefix}/produtos/`);

        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(titulo);
        await expect(page.locator("article.product")).toHaveCount(SLUGS.length);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            "href",
            `${SITE}${prefix}/produtos/`,
        );
        await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);
    });

    for (const slug of SLUGS) {
        test(`Produto ${slug} em ${lang}: página completa`, async ({ page }) => {
            const resposta = await page.goto(`${prefix}/produtos/${slug}/`);

            expect(resposta?.status()).toBe(200);
            await expect(page.locator("html")).toHaveAttribute("lang", lang);
            await expect(page.getByRole("heading", { level: 2, name: sobre })).toBeVisible();
            await expect(
                page.locator("#conteudo").getByRole("link", { name: orcamento }),
            ).toHaveAttribute("href", `/orcamento/?produto=${slug}`);
            await expect(
                page.locator("#conteudo").getByRole("link", { name: voltar }),
            ).toHaveAttribute("href", `${prefix}/produtos/`);
        });
    }
}
