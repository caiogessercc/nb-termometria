import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const POPUP_TITLE = "Página de demonstração";
const PAGES = [
    { name: "FAQ", path: "/faq/", other: "/orcamento/" },
    { name: "Orçamento", path: "/orcamento/", other: "/agendamento/" },
    { name: "Agendamento", path: "/agendamento/", other: "/faq/" },
];

for (const { name, path, other } of PAGES) {
    test.describe(`popup de demonstração: ${name}`, () => {
        test("abre na primeira visita e fecha com Esc", async ({ page }) => {
            await page.goto(path);

            const dialog = page.getByRole("dialog", { name: POPUP_TITLE });
            await expect(dialog).toBeVisible();
            await expect(dialog.getByRole("link", { name: /Ir ao contato oficial/ })).toBeVisible();

            await page.keyboard.press("Escape");
            await expect(dialog).toBeHidden();
            await expect(page.locator('[data-js="demo-notice"]')).toBeVisible();
        });

        test("não volta ao recarregar nem ao ir a outra página da sessão", async ({ page }) => {
            await page.goto(path);
            await expect(page.getByRole("dialog", { name: POPUP_TITLE })).toBeVisible();
            await page.keyboard.press("Escape");

            await page.reload();
            await expect(page.locator("dialog")).toHaveCount(0);

            await page.goto(other);
            await expect(page.locator("dialog")).toHaveCount(0);
        });

        test("sem violações de acessibilidade com o popup aberto", async ({ page }) => {
            await page.goto(path);
            await expect(page.getByRole("dialog", { name: POPUP_TITLE })).toBeVisible();

            const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
            expect(results.violations).toEqual([]);
        });
    });
}

test.describe("aviso de demonstração sem JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    for (const { name, path } of PAGES) {
        test(`${name} mostra a linha fixa e nenhum popup`, async ({ page }) => {
            await page.goto(path);

            await expect(page.locator('[data-js="demo-notice"]')).toBeVisible();
            await expect(page.locator("dialog")).toHaveCount(0);
        });
    }
});
