import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.ts";
import { choose, createQuote } from "./helpers/orcamento.ts";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const PROTOCOL = /ORC-\d{8}-[A-Z2-9]{4}/;

function nextBusinessDay(): string {
    const date = new Date();
    date.setDate(date.getDate() + 2);
    while ([0, 6].includes(date.getDay())) {
        date.setDate(date.getDate() + 1);
    }
    const pad = (value: number): string => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

async function openBookingFromQuote(page: Page): Promise<void> {
    await page.goto("/orcamento/");
    await createQuote(page);
    await page.getByRole("link", { name: /^Agendar visita técnica/ }).click();
    await expect(page).toHaveURL(/\/agendamento\/\?orcamento=.+/);
}

async function fillBooking(
    page: Page,
    { remember = false }: { remember?: boolean } = {},
): Promise<void> {
    await page.getByLabel("Nome *").fill("Maria da Silva");
    await page.getByLabel("E-mail *").fill("maria@example.com");
    await page.getByLabel(/^Telefone com DDD/).fill("66999991234");
    await page.getByLabel("Tipo de serviço *").selectOption("instalacao");
    await page.getByLabel("Data *").fill(nextBusinessDay());
    await page.getByLabel("Horário *").selectOption("07:00");
    if (remember) {
        await choose(page, "Lembrar meus dados neste navegador");
    }
}

async function submitBooking(page: Page): Promise<void> {
    await page.getByRole("button", { name: "Agendar" }).click();
    const dialog = page.getByRole("dialog", { name: "Agendamento registrado" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
}

test.describe("agendamento a partir de um orçamento", () => {
    test("abre a visita técnica com o resumo do orçamento e o contato escondido", async ({
        page,
    }) => {
        await openBookingFromQuote(page);

        await expect(page.getByRole("heading", { name: "Agendar visita técnica" })).toBeVisible();
        const summary = page.locator('[data-js="booking-context"]');
        await expect(summary).toContainText(PROTOCOL);
        await expect(summary).toContainText("Instalação nova");
        await expect(summary).toContainText("Sorriso/MT");

        await expect(page.getByLabel("Nome *")).toBeHidden();
        await expect(page.getByLabel("E-mail *")).toBeHidden();
        await expect(page.getByLabel(/^Telefone com DDD/)).toBeHidden();
        await expect(page.getByLabel("Tipo de serviço *")).toHaveValue("visita-tecnica");
        await expect(page.locator("#servico option")).toHaveCount(1);
    });

    test("agenda a visita técnica de 2 horas e mostra o orçamento de origem", async ({ page }) => {
        await openBookingFromQuote(page);

        await page.getByLabel("Data *").fill(nextBusinessDay());
        await page.getByLabel("Horário *").selectOption("07:00");
        await submitBooking(page);

        const list = page.locator('[data-js="booking-list"]');
        await expect(list).toContainText("Visita técnica");
        await expect(list).toContainText("das 07:00 às 09:00");
        await expect(list).toContainText("Maria da Silva");
        await expect(list).toContainText(new RegExp(`Referente ao orçamento ${PROTOCOL.source}`));
        await expect(page.getByLabel("Data *")).toHaveValue("");
        await expect(page.getByLabel("Nome *")).toBeHidden();
    });

    test("sem violações de acessibilidade no agendamento com contexto", async ({ page }) => {
        await openBookingFromQuote(page);

        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(results.violations).toEqual([]);
    });
});

test.describe("agendamento sem orçamento", () => {
    test("um orçamento desconhecido mostra o aviso e o formulário padrão", async ({ page }) => {
        await page.goto("/agendamento/?orcamento=nao-existe");

        await expect(
            page.getByText(/Não encontramos esse orçamento neste navegador/),
        ).toBeVisible();
        await expect(page.getByLabel("Nome *")).toBeVisible();
        await expect(page.locator("#servico")).not.toContainText("Visita técnica");
    });

    test("o formulário padrão não oferece a visita técnica", async ({ page }) => {
        await page.goto("/agendamento/");

        await expect(page.getByLabel("Nome *")).toBeVisible();
        await expect(page.getByRole("heading", { name: "Novo agendamento" })).toBeVisible();
        await expect(page.locator("#servico")).not.toContainText("Visita técnica");
        await expect(page.locator('[data-js="booking-notice"]')).toBeHidden();
    });
});

test.describe("contato lembrado no agendamento", () => {
    test("lembra os dados depois de agendar e permite apagá-los", async ({ page }) => {
        await page.goto("/agendamento/");
        await fillBooking(page, { remember: true });
        await submitBooking(page);

        await expect(page.getByLabel("Nome *")).toHaveValue("Maria da Silva");
        await expect(page.getByText(/Preenchemos nome, e-mail e telefone/)).toBeVisible();

        await page.getByRole("button", { name: "Limpar dados salvos" }).click();
        await expect(page.getByLabel("Nome *")).toHaveValue("");
        await expect(page.getByText(/foram apagados deste navegador/)).toBeVisible();
    });

    test("não guarda os dados sem a caixa marcada", async ({ page }) => {
        await page.goto("/agendamento/");
        await fillBooking(page);
        await submitBooking(page);
        await page.reload();

        await expect(page.getByLabel("Nome *")).toHaveValue("");
    });

    test("usa os dados lembrados no orçamento", async ({ page }) => {
        await page.goto("/orcamento/");
        await createQuote(page, { remember: true });
        await page.goto("/agendamento/");

        await expect(page.getByLabel("Nome *")).toHaveValue("Maria da Silva");
        await expect(page.getByLabel("E-mail *")).toHaveValue("maria@example.com");
    });

    test("sem violações de acessibilidade com os dados salvos", async ({ page }) => {
        await page.goto("/orcamento/");
        await createQuote(page, { remember: true });
        await page.goto("/agendamento/");
        await expect(page.getByText(/Preenchemos nome, e-mail e telefone/)).toBeVisible();

        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(results.violations).toEqual([]);
    });
});
