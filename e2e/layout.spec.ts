import type { Page } from "@playwright/test";
import type { PageKey } from "../src/data/navigation.ts";
import { getDictionary } from "../src/i18n/dictionary.ts";
import { DEFAULT_LOCALE, type Locale } from "../src/i18n/locales.ts";
import { stripLocale } from "../src/i18n/routing.ts";
import { test, expect } from "./fixtures.ts";
import { PAGES } from "./pages.ts";

const CHAVES: Record<string, PageKey> = {
    "/": "home",
    "/sobre/": "sobre",
    "/produtos/": "produtos",
    "/agendamento/": "agendamento",
    "/contato/": "contato",
    "/faq/": "faq",
    "/orcamento/": "orcamento",
};

test.use({ javaScriptEnabled: false });

function normalizar(html: string): string {
    return html.replace(/\s+aria-current="page"/g, "").replace(/\s+/g, " ");
}

async function lerLayout(page: Page, caminho: string): Promise<{ header: string; footer: string }> {
    await page.goto(caminho);
    return {
        header: normalizar(await page.locator("header.header").evaluate((el) => el.outerHTML)),
        footer: normalizar(await page.locator("footer.footer").evaluate((el) => el.outerHTML)),
    };
}

test("header e footer são iguais em todas as páginas do mesmo idioma", async ({ page }) => {
    const referencias = new Map<Locale, { header: string; footer: string }>();

    for (const { path, locale = DEFAULT_LOCALE } of PAGES) {
        const atual = await lerLayout(page, path);
        const referencia = referencias.get(locale);

        if (referencia === undefined) {
            referencias.set(locale, atual);
            continue;
        }
        expect(atual.header, `header de ${path}`).toBe(referencia.header);
        expect(atual.footer, `footer de ${path}`).toBe(referencia.footer);
    }
});

test("cada página marca o próprio link do menu como atual", async ({ page }) => {
    for (const { path, locale = DEFAULT_LOCALE } of PAGES) {
        await page.goto(path);
        const dicionario = getDictionary(locale);
        const atuais = page
            .getByRole("navigation", { name: dicionario.header.navLabel })
            .locator('[aria-current="page"]');
        const chave = CHAVES[stripLocale(path)];

        if (chave === undefined) {
            await expect(atuais, `link atual de ${path}`).toHaveCount(0);
        } else {
            await expect(atuais, `link atual de ${path}`).toHaveCount(1);
            await expect(atuais, `link atual de ${path}`).toHaveText(dicionario.nav[chave]);
        }
    }
});

test("menu e rodapé funcionam sem JavaScript", async ({ page }) => {
    await page.goto("/");

    const nav = page.getByRole("navigation", { name: "Principal" });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link")).toHaveCount(7);
    await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();

    const rodape = page.getByRole("contentinfo");
    await expect(rodape.getByRole("link", { name: /\(66\) 98467-5119/ })).toBeVisible();
    await expect(rodape).toContainText("Este não é o site oficial da empresa");
    await expect(rodape).toContainText("NB Termometria LTDA ME");
});

test.describe("com JavaScript", () => {
    test.use({ javaScriptEnabled: true, viewport: { width: 375, height: 800 } });

    test("botão Menu abre e fecha a navegação no celular", async ({ page }) => {
        await page.goto("/");

        const botao = page.getByRole("button", { name: "Menu" });
        const nav = page.getByRole("navigation", { name: "Principal" });

        await expect(botao).toHaveAttribute("aria-expanded", "false");
        await expect(nav).toBeHidden();

        await botao.click();
        await expect(botao).toHaveAttribute("aria-expanded", "true");
        await expect(nav).toBeVisible();

        await page.keyboard.press("Escape");
        await expect(botao).toHaveAttribute("aria-expanded", "false");
        await expect(nav).toBeHidden();
    });
});
