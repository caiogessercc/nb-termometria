import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test.beforeEach(async ({ page }) => {
    await page.goto("/faq/");
});

test("avisa que a página é uma demonstração", async ({ page }) => {
    const notice = page.locator('[data-js="demo-notice"]');

    await expect(notice).toBeVisible();
    await expect(notice).toContainText("Demonstração");
    await expect(notice).toContainText("Lorem Ipsum");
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
