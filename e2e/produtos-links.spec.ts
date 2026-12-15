import { test, expect } from "./fixtures.ts";

const PRODUTOS: [nome: string, caminho: string][] = [
    ["Cabo Pêndulo", "/produtos/cabo-pendulo/"],
    ["Cabo Sensor Termopar Tipo K", "/produtos/cabo-sensor-termopar-tipo-k/"],
    ["Termômetro Digital TD4A", "/produtos/termometro-digital-td4a/"],
    ["Sensor de Nível Rotativo", "/produtos/sensor-de-nivel-rotativo/"],
    ["Thermo Smart", "/produtos/termometria-thermo/"],
    ["Caixas de Tomadas Inteligentes", "/produtos/caixas-de-tomadas-inteligentes/"],
];

for (const [nome, caminho] of PRODUTOS) {
    test(`"Ver produto" de ${nome} abre a página própria`, async ({ page }) => {
        await page.goto("/produtos/");
        const card = page.locator("article.product", {
            has: page.getByRole("heading", { name: nome, exact: true }),
        });
        await expect(card.locator("a.product__action")).toHaveAttribute("href", caminho);

        const resposta = await page.goto(caminho);
        expect(resposta?.status()).toBe(200);
        await expect(page.getByRole("heading", { level: 1, name: nome })).toBeVisible();
    });
}
