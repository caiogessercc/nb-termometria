import { expect, test } from "@playwright/test";
import { PAGES } from "./pages.js";

const PRODUTOS = PAGES.filter(({ name }) => name.startsWith("Produto: "));

for (const { name, path } of PRODUTOS) {
    test(`página de produto completa: ${name}`, async ({ page }) => {
        await page.goto(path);

        const imagem = page.locator("figure img");
        await expect(imagem).toBeVisible();
        await expect(imagem).toHaveAttribute("alt", /\S/);
        await expect.poll(() => imagem.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);

        await expect(
            page.getByRole("heading", { level: 2, name: "Sobre o produto" }),
        ).toBeVisible();
        await expect(page.getByRole("link", { name: "Solicitar orçamento" })).toHaveAttribute(
            "href",
            /^\/orcamento\/\?produto=[a-z0-9-]+$/,
        );
        await expect(page.getByRole("link", { name: "Voltar aos produtos" })).toHaveAttribute(
            "href",
            "/produtos/",
        );
    });
}
