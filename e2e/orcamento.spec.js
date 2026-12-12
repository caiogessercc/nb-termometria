import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PATH = "/orcamento/";
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const heading = (page, step) =>
    page.getByRole("heading", { name: new RegExp(`Passo ${step} de 4`) });
const next = (page) => page.getByRole("button", { name: "Continuar" });

async function choose(page, label) {
    await page.locator("label:visible", { hasText: new RegExp(`^${label}$`) }).click();
}

async function fillRequestStep(page) {
    await choose(page, "Instalação nova");
    await next(page).click();
}

async function fillUnitStep(page) {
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

async function fillUntilReview(page, options) {
    await fillRequestStep(page);
    await fillUnitStep(page);
    await fillContactStep(page, options);
}

async function createQuote(page, options) {
    await fillUntilReview(page, options);
    await page.getByRole("button", { name: "Criar orçamento" }).click();
    const dialog = page.getByRole("dialog", { name: "Orçamento criado" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
}

test.describe("orçamento com JavaScript", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto(PATH);
    });

    test("começa no passo 1 e marca o passo atual", async ({ page }) => {
        await expect(heading(page, 1)).toBeVisible();
        await expect(heading(page, 2)).toBeHidden();
        await expect(page.locator('[aria-current="step"]')).toContainText("O pedido");
    });

    test("não avança sem preencher e leva o foco ao primeiro campo inválido", async ({ page }) => {
        await next(page).click();

        await expect(page.getByText("Escolha o tipo de pedido.", { exact: true })).toBeVisible();
        await expect(
            page.getByText("Corrija 1 campo para continuar.", { exact: true }),
        ).toBeVisible();
        await expect(page.getByRole("radio", { name: "Instalação nova" })).toBeFocused();
        await expect(heading(page, 1)).toBeVisible();
    });

    test("move o foco para o título de cada passo", async ({ page }) => {
        await fillRequestStep(page);
        await expect(heading(page, 2)).toBeFocused();

        await page.getByRole("button", { name: "Voltar" }).click();
        await expect(heading(page, 1)).toBeFocused();
    });

    test("'Outro' mostra o campo de descrição e o exige", async ({ page }) => {
        const description = page.getByLabel("Descreva o que você precisa *");
        await expect(description).toBeHidden();

        await choose(page, "Outro");
        await expect(description).toBeVisible();

        await next(page).click();
        await expect(page.getByText("Descreva o que você precisa.", { exact: true })).toBeVisible();

        await description.fill("Silo-bolsa");
        await next(page).click();
        await expect(heading(page, 2)).toBeFocused();
    });

    test("aponta erro de formato ao sair do campo", async ({ page }) => {
        await fillRequestStep(page);
        await page.getByLabel("Quantidade de unidades *").fill("abc");
        await page.keyboard.press("Tab");

        await expect(page.getByText("Use apenas números inteiros.", { exact: true })).toBeVisible();
    });

    test("a revisão mostra os dados e permite editar um bloco", async ({ page }) => {
        await fillUntilReview(page);

        await expect(heading(page, 4)).toBeFocused();
        await expect(page.getByText("Sorriso/MT")).toBeVisible();
        await expect(page.getByText("maria@example.com")).toBeVisible();

        await page.getByRole("button", { name: "Editar O pedido" }).click();
        await expect(heading(page, 1)).toBeFocused();

        await page.getByRole("button", { name: "Voltar à revisão" }).click();
        await expect(heading(page, 4)).toBeFocused();
    });

    test("cria o orçamento, avisa que nada é enviado e mostra na lista", async ({ page }) => {
        await createQuote(page);

        const list = page.locator('[data-js="quote-list"]');
        await expect(list).toContainText("Instalação nova");
        await expect(list).toContainText(/Protocolo ORC-\d{8}-[A-Z2-9]{4}/);
        await expect(heading(page, 1)).toBeVisible();
    });

    test("exclui um orçamento da lista", async ({ page }) => {
        await createQuote(page);
        await page.getByRole("button", { name: /^Excluir o orçamento/ }).click();

        await expect(
            page.getByText("Você ainda não tem orçamentos neste navegador."),
        ).toBeVisible();
    });

    test("pagina a lista de 3 em 3", async ({ page }) => {
        for (let index = 0; index < 4; index += 1) {
            await createQuote(page);
        }

        const cards = page.locator(".quote-card");
        await expect(cards).toHaveCount(3);
        await expect(page.getByText("Página 1 de 2", { exact: true })).toBeVisible();
        await expect(page.getByRole("button", { name: "Anterior" })).toBeDisabled();

        await page.getByRole("button", { name: "Próxima" }).click();
        await expect(cards).toHaveCount(1);
        await expect(page.getByText("Página 2 de 2", { exact: true })).toBeVisible();
        await expect(page.getByRole("button", { name: "Anterior" })).toBeFocused();
    });

    test("lembra os dados de contato e permite apagá-los", async ({ page }) => {
        await createQuote(page, { remember: true });
        await page.reload();
        await fillRequestStep(page);
        await fillUnitStep(page);

        await expect(page.getByLabel("Nome *")).toHaveValue("Maria da Silva");
        await expect(page.getByText(/Preenchemos nome, e-mail e telefone/)).toBeVisible();

        await page.getByRole("button", { name: "Limpar dados salvos" }).click();
        await expect(page.getByLabel("Nome *")).toHaveValue("");
        await expect(page.getByText(/foram apagados deste navegador/)).toBeVisible();
    });

    test("não guarda os dados de contato sem a caixa marcada", async ({ page }) => {
        await createQuote(page);
        await page.reload();
        await fillRequestStep(page);
        await fillUnitStep(page);

        await expect(page.getByLabel("Nome *")).toHaveValue("");
    });

    test("sem violações de acessibilidade na revisão", async ({ page }) => {
        await fillUntilReview(page);

        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(results.violations).toEqual([]);
    });

    test("sem violações de acessibilidade com erros visíveis", async ({ page }) => {
        await next(page).click();

        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(results.violations).toEqual([]);
    });
});

test.describe("orçamento vindo de outras páginas", () => {
    test("?produto= marca o produto na página de orçamento", async ({ page }) => {
        await page.goto(`${PATH}?produto=cabo-pendulo`);

        await expect(page.getByRole("checkbox", { name: "Cabo Pêndulo" })).toBeChecked();
    });

    test("o botão da página do produto leva ao orçamento com o produto marcado", async ({
        page,
    }) => {
        await page.goto("/produtos/cabo-pendulo/");
        await page.getByRole("link", { name: "Solicitar orçamento" }).click();

        await expect(page).toHaveURL(/\/orcamento\/\?produto=cabo-pendulo$/);
        await expect(page.getByRole("checkbox", { name: "Cabo Pêndulo" })).toBeChecked();
    });
});

test.describe("orçamento sem JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("mostra o aviso e as etapas empilhadas, sem botões de envio", async ({ page }) => {
        await page.goto(PATH);

        await expect(page.locator("noscript p")).toContainText("ative o JavaScript");
        await expect(heading(page, 1)).toBeVisible();
        await expect(heading(page, 2)).toBeVisible();
        await expect(heading(page, 3)).toBeVisible();
        await expect(next(page)).toBeHidden();
        await expect(page.getByRole("button", { name: "Criar orçamento" })).toBeHidden();
    });
});
