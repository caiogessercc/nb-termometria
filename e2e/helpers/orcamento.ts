import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

interface ContactOptions {
    remember?: boolean;
}

export const heading = (page: Page, step: number): Locator =>
    page.getByRole("heading", { name: new RegExp(`Passo ${step} de 4`) });
export const next = (page: Page): Locator => page.getByRole("button", { name: "Continuar" });

export async function choose(page: Page, label: string): Promise<void> {
    await page.locator("label:visible", { hasText: new RegExp(`^${label}$`) }).click();
}

export async function fillRequestStep(page: Page): Promise<void> {
    await choose(page, "Instalação nova");
    await next(page).click();
}

export async function fillUnitStep(page: Page): Promise<void> {
    await choose(page, "Silo metálico");
    await page.getByLabel("Quantidade de unidades *").fill("2");
    await page.getByLabel("Cidade da unidade *").fill("Sorriso");
    await page.getByLabel("Estado (UF) *").selectOption("MT");
    await next(page).click();
}

async function fillContactStep(
    page: Page,
    { remember = false }: ContactOptions = {},
): Promise<void> {
    await page.getByLabel("Nome *").fill("Maria da Silva");
    await page.getByLabel(/^Telefone com DDD/).fill("66999991234");
    await page.getByLabel("E-mail *").fill("maria@example.com");
    await choose(page, "Telefone");
    if (remember) {
        await choose(page, "Lembrar meus dados neste navegador");
    }
    await next(page).click();
}

export async function fillUntilReview(page: Page, options?: ContactOptions): Promise<void> {
    await fillRequestStep(page);
    await fillUnitStep(page);
    await fillContactStep(page, options);
}

export async function createQuote(page: Page, options?: ContactOptions): Promise<void> {
    await fillUntilReview(page, options);
    await page.getByRole("button", { name: "Criar orçamento" }).click();
    const dialog = page.getByRole("dialog", { name: "Orçamento criado" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
}
