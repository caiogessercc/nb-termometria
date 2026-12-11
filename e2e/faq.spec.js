import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test.beforeEach(async ({ page }) => {
    await page.goto("/faq/");
});

test("avisa que a página é uma demonstração", async ({ page }) => {
    await expect(
        page.getByRole("heading", { level: 2, name: "Página de demonstração" }),
    ).toBeVisible();
});

test("mostra as perguntas fechadas", async ({ page }) => {
    await expect(page.locator("details.faq__item").first()).toBeVisible();
    await expect(page.locator("details.faq__item[open]")).toHaveCount(0);
});

test("abre e fecha uma pergunta sem JavaScript", async ({ page }) => {
    const pergunta = page.locator("details.faq__item").first();
    const titulo = pergunta.locator("summary");

    await titulo.click();
    await expect(pergunta).toHaveAttribute("open", "");

    await titulo.click();
    await expect(pergunta).not.toHaveAttribute("open");
});
