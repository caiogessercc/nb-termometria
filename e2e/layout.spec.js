import { test, expect } from "@playwright/test";

const PAGINAS = [
    "/",
    "/sobre/",
    "/produtos/",
    "/agendamento/",
    "/contato/",
    "/404.html",
    "/produtos/cabo-pendulo/",
    "/produtos/cabo-sensor-termopar-tipo-k/",
    "/produtos/termometro-digital-td4a/",
    "/produtos/sensor-de-nivel-rotativo/",
    "/produtos/termometria-thermo/",
    "/produtos/caixas-de-tomadas-inteligentes/",
];

/** Link do menu que deve estar marcado como página atual em cada caminho. */
const ATUAL = {
    "/": "Home",
    "/sobre/": "Sobre",
    "/produtos/": "Produtos",
    "/agendamento/": "Agendamento",
    "/contato/": "Contato",
};

test.use({ javaScriptEnabled: false });

/** Remove o que varia por página (aria-current) e normaliza espaços. */
function normalizar(html) {
    return html.replace(/\s+aria-current="page"/g, "").replace(/\s+/g, " ");
}

async function lerLayout(page, caminho) {
    await page.goto(caminho);
    return {
        header: normalizar(await page.locator("header.header").evaluate((el) => el.outerHTML)),
        footer: normalizar(await page.locator("footer.footer").evaluate((el) => el.outerHTML)),
    };
}

test("header e footer são iguais em todas as páginas", async ({ page }) => {
    const referencia = await lerLayout(page, PAGINAS[0]);

    for (const caminho of PAGINAS.slice(1)) {
        const atual = await lerLayout(page, caminho);
        expect(atual.header, `header de ${caminho}`).toBe(referencia.header);
        expect(atual.footer, `footer de ${caminho}`).toBe(referencia.footer);
    }
});

test("cada página marca o próprio link do menu como atual", async ({ page }) => {
    for (const caminho of PAGINAS) {
        await page.goto(caminho);
        const atuais = page
            .getByRole("navigation", { name: "Principal" })
            .locator('[aria-current="page"]');

        if (caminho in ATUAL) {
            await expect(atuais, `link atual de ${caminho}`).toHaveCount(1);
            await expect(atuais, `link atual de ${caminho}`).toHaveText(ATUAL[caminho]);
        } else {
            await expect(atuais, `link atual de ${caminho}`).toHaveCount(0);
        }
    }
});

test("menu e rodapé funcionam sem JavaScript", async ({ page }) => {
    await page.goto("/");

    const nav = page.getByRole("navigation", { name: "Principal" });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link")).toHaveCount(5);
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
