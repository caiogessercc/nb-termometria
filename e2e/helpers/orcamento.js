import { expect } from "@playwright/test";

export const heading = (page, step) =>
    page.getByRole("heading", { name: new RegExp(`Passo ${step} de 4`) });
export const next = (page) => page.getByRole("button", { name: "Continuar" });

export async function choose(page, label) {
    await page.locator("label:visible", { hasText: new RegExp(`^${label}$`) }).click();
}

export async function fillRequestStep(page) {
    await choose(page, "Instalação nova");
    await next(page).click();
}

export async function fillUnitStep(page) {
    await choose(page, "Silo metálico");
    await page.getByLabel("Quantidade de unidades *").fill("2");
    await page.getByLabel("Cidade da unidade *").fill("Sorriso");
    await page.getByLabel("Estado (UF) *").selectOption("MT");
    await next(page).click();
}

async function fillContactStep(page, { remember = false } = {}) {
    await page.getByLabel("Nome *").fill("Maria da Silva");
    await page.getByLabel(/^Telefone com DDD/).fill("66999991234");
    await page.getByLabel("E-mail *").fill("maria@example.com");
    await choose(page, "Telefone");
    if (remember) {
        await choose(page, "Lembrar meus dados neste navegador");
    }
    await next(page).click();
}

export async function fillUntilReview(page, options) {
    await fillRequestStep(page);
    await fillUnitStep(page);
    await fillContactStep(page, options);
}

export async function createQuote(page, options) {
    await fillUntilReview(page, options);
    await page.getByRole("button", { name: "Criar orçamento" }).click();
    const dialog = page.getByRole("dialog", { name: "Orçamento criado" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
}
