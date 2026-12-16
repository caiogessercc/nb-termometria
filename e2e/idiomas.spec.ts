import { getDictionary } from "../src/i18n/dictionary.ts";
import { getScriptMessages } from "../src/i18n/script-messages.ts";
import { expect, test } from "./fixtures.ts";

const SITE = "https://nb-termometria.pages.dev";

const HOME = [
    { path: "/", lang: "pt-BR", titulo: "Termometria para silos e armazéns de grãos" },
    { path: "/en/", lang: "en", titulo: "Temperature monitoring for grain silos and warehouses" },
    { path: "/de/", lang: "de", titulo: "Temperaturmessung für Getreidesilos und Getreidelager" },
] as const;

const SOBRE = [
    { path: "/sobre/", lang: "pt-BR", titulo: "Sobre a NB Termometria" },
    { path: "/en/sobre/", lang: "en", titulo: "About NB Termometria" },
    { path: "/de/sobre/", lang: "de", titulo: "Über NB Termometria" },
] as const;

const OUTRAS = [
    { nome: "Contato", base: "/contato/", path: "/contato/", lang: "pt-BR", titulo: "Contato" },
    { nome: "Contato", base: "/contato/", path: "/en/contato/", lang: "en", titulo: "Contact" },
    { nome: "Contato", base: "/contato/", path: "/de/contato/", lang: "de", titulo: "Kontakt" },
    {
        nome: "FAQ",
        base: "/faq/",
        path: "/faq/",
        lang: "pt-BR",
        titulo: "Perguntas frequentes",
    },
    {
        nome: "FAQ",
        base: "/faq/",
        path: "/en/faq/",
        lang: "en",
        titulo: "Frequently asked questions",
    },
    {
        nome: "FAQ",
        base: "/faq/",
        path: "/de/faq/",
        lang: "de",
        titulo: "Häufig gestellte Fragen",
    },
    {
        nome: "Orçamento",
        base: "/orcamento/",
        path: "/orcamento/",
        lang: "pt-BR",
        titulo: "Orçamento",
    },
    {
        nome: "Orçamento",
        base: "/orcamento/",
        path: "/en/orcamento/",
        lang: "en",
        titulo: "Quote",
    },
    {
        nome: "Orçamento",
        base: "/orcamento/",
        path: "/de/orcamento/",
        lang: "de",
        titulo: "Angebot anfragen",
    },
    {
        nome: "Agendamento",
        base: "/agendamento/",
        path: "/agendamento/",
        lang: "pt-BR",
        titulo: "Agendamento",
    },
    {
        nome: "Agendamento",
        base: "/agendamento/",
        path: "/en/agendamento/",
        lang: "en",
        titulo: "Scheduling",
    },
    {
        nome: "Agendamento",
        base: "/agendamento/",
        path: "/de/agendamento/",
        lang: "de",
        titulo: "Termin buchen",
    },
] as const;

for (const { path, lang, titulo } of HOME) {
    test(`Home em ${lang}: idioma, título e alternativas`, async ({ page }) => {
        await page.goto(path);

        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(titulo);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            "href",
            `${SITE}${path}`,
        );
        await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);
        await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
            "href",
            `${SITE}/`,
        );
    });
}

for (const { path, lang, titulo } of SOBRE) {
    test(`Sobre em ${lang}: idioma, título e alternativas`, async ({ page }) => {
        await page.goto(path);

        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(titulo);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            "href",
            `${SITE}${path}`,
        );
        await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);
        await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
            "href",
            `${SITE}/sobre/`,
        );
    });
}

for (const { nome, base, path, lang, titulo } of OUTRAS) {
    test(`${nome} em ${lang}: idioma, título e alternativas`, async ({ page }) => {
        await page.goto(path);

        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.locator("main h1")).toHaveText(titulo);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            "href",
            `${SITE}${path}`,
        );
        await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);
        await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
            "href",
            `${SITE}${base}`,
        );
    });
}

test("página sem tradução não declara alternativas", async ({ page }) => {
    await page.goto("/404.html");

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
});

test("em inglês, o menu aponta para as páginas em inglês", async ({ page }) => {
    const { nav } = getDictionary("en");
    await page.goto("/en/sobre/");

    const menu = page.locator("header.header nav");
    await expect(menu.locator("a", { hasText: nav.sobre })).toHaveAttribute("href", "/en/sobre/");
    await expect(menu.locator("a", { hasText: nav.contato })).toHaveAttribute(
        "href",
        "/en/contato/",
    );
    await expect(menu.locator("a", { hasText: nav.orcamento })).toHaveAttribute(
        "href",
        "/en/orcamento/",
    );
    await expect(menu.locator("a", { hasText: nav.agendamento })).toHaveAttribute(
        "href",
        "/en/agendamento/",
    );
});

test.describe("formulário de contato em inglês", () => {
    const { validation, contact, dialog } = getScriptMessages("en");

    test("mostra os erros de validação em inglês", async ({ page }) => {
        await page.goto("/en/contato/");

        await page.locator('[data-js="contact-form"] button[type="submit"]').click();

        await expect(page.locator("#nome-erro")).toHaveText(validation.nameRequired);
        await expect(page.locator("#email-erro")).toHaveText(validation.emailRequired);
        await expect(page.locator("#assunto-erro")).toHaveText(validation.subjectInvalid);
        await expect(page.locator("#mensagem-erro")).toHaveText(validation.messageRequired);
    });

    test("abre o diálogo de mensagem validada em inglês", async ({ page }) => {
        await page.goto("/en/contato/");

        await page.locator("#nome").fill("Maria Silva");
        await page.locator("#email").fill("maria@example.com");
        await page.locator("#assunto").selectOption("duvidas");
        await page.locator("#mensagem").fill("I would like to know more about the products.");
        await page.locator('[data-js="contact-form"] button[type="submit"]').click();

        const aviso = page.getByRole("dialog");
        await expect(aviso.getByRole("heading", { name: contact.validatedTitle })).toBeVisible();
        await expect(aviso.getByRole("link", { name: dialog.officialContact })).toBeVisible();
    });
});

test.describe("orçamento em inglês", () => {
    const { quote, dialog } = getScriptMessages("en");

    test("mostra os erros de validação em inglês", async ({ page }) => {
        await page.goto("/en/orcamento/");

        await page.getByRole("button", { name: quote.form.next }).click();

        await expect(page.locator('[data-js="quote-form-error"]')).toHaveText(quote.form.fixOne);
        await expect(page.locator("#quote-requestType-erro")).toHaveText(
            quote.validation.requestType,
        );
    });

    test("percorre as etapas e confirma o orçamento em inglês", async ({ page }) => {
        const choose = (label: RegExp): Promise<void> =>
            page.locator("label:visible", { hasText: label }).click();
        const next = page.getByRole("button", { name: quote.form.next });

        await page.goto("/en/orcamento/");

        await choose(/^New installation$/);
        await next.click();

        await choose(/^Metal silo$/);
        await page.locator("#quote-unitCount").fill("2");
        await page.locator("#quote-city").fill("Sorriso");
        await page.locator("#quote-state").selectOption("MT");
        await next.click();

        await page.locator("#quote-name").fill("Maria Silva");
        await page.locator("#quote-phone").fill("66999991234");
        await page.locator("#quote-email").fill("maria@example.com");
        await choose(/^Email$/);
        await next.click();

        await expect(page.getByRole("heading", { name: /Step 4 of 4/ })).toBeVisible();
        await expect(
            page.getByText("New installation").locator("visible=true").first(),
        ).toBeVisible();

        await page.getByRole("button", { name: quote.form.submit }).click();

        const aviso = page.getByRole("dialog", { name: quote.created.title });
        await expect(aviso).toBeVisible();
        await expect(aviso.getByRole("link", { name: dialog.officialContact })).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(aviso).toBeHidden();
        await expect(page.locator('[data-js="quote-list"]')).toContainText("Reference ORC-");
    });
});

function nextBusinessDay(): string {
    const date = new Date();
    date.setDate(date.getDate() + 2);
    while ([0, 6].includes(date.getDay())) {
        date.setDate(date.getDate() + 1);
    }
    const pad = (value: number): string => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

test.describe("agendamento em inglês", () => {
    const { validation, booking, dialog } = getScriptMessages("en");
    const submit = '[data-js="booking-form"] button[type="submit"]';

    test("mostra os erros de validação em inglês", async ({ page }) => {
        await page.goto("/en/agendamento/");

        await page.locator(submit).click();

        await expect(page.locator("#nome-erro")).toHaveText(validation.nameRequired);
        await expect(page.locator("#servico-erro")).toHaveText(booking.validation.serviceId);
        await expect(page.locator("#data-erro")).toHaveText(booking.validation.dateRequired);
        await expect(page.locator("#horario-erro")).toHaveText(booking.validation.timeRequired);
    });

    test("agenda e confirma o agendamento em inglês", async ({ page }) => {
        await page.goto("/en/agendamento/");

        await page.locator("#nome").fill("Maria Silva");
        await page.locator("#email").fill("maria@example.com");
        await page.locator("#telefone").fill("66999991234");
        await page.locator("#servico").selectOption("instalacao");
        await page.locator("#data").fill(nextBusinessDay());
        await page.locator("#horario").selectOption("07:00");
        await page.locator(submit).click();

        const aviso = page.getByRole("dialog", { name: booking.created.title });
        await expect(aviso).toBeVisible();
        await expect(aviso.getByRole("link", { name: dialog.officialContact })).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(aviso).toBeHidden();
        await expect(page.locator('[data-js="booking-list"]')).toContainText("from 07:00 to 09:00");
    });
});

test("FAQ em alemão abre o popup de demonstração em alemão", async ({ page }) => {
    const { demo, dialog } = getScriptMessages("de");

    await page.addInitScript(() => {
        try {
            globalThis.sessionStorage.removeItem("nb-termometria:demonstracao-vista");
        } catch {
            // Sem armazenamento disponível, o popup abre normalmente.
        }
    });
    await page.goto("/de/faq/");

    const aviso = page.getByRole("dialog", { name: demo.title });
    await expect(aviso).toBeVisible();
    await expect(aviso.getByRole("link", { name: dialog.officialContact })).toBeVisible();
});

test.describe("detecção do idioma pelo navegador", () => {
    test.describe("navegador em inglês", () => {
        test.use({ locale: "en-US" });

        test("leva a Home para /en/", async ({ page }) => {
            await page.goto("/");

            await expect(page).toHaveURL("/en/");
            await expect(page.locator("html")).toHaveAttribute("lang", "en");
        });

        test("decide uma vez por sessão: voltar a / não redireciona de novo", async ({ page }) => {
            await page.goto("/");
            await expect(page).toHaveURL("/en/");

            await page.goto("/");
            await page.waitForLoadState("load");
            await expect(page).toHaveURL("/");
            await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
        });

        test("não redireciona as outras páginas", async ({ page }) => {
            await page.goto("/sobre/");
            await page.waitForLoadState("load");

            await expect(page).toHaveURL("/sobre/");
        });
    });

    test.describe("navegador em alemão", () => {
        test.use({ locale: "de-DE" });

        test("leva a Home para /de/", async ({ page }) => {
            await page.goto("/");

            await expect(page).toHaveURL("/de/");
            await expect(page.locator("html")).toHaveAttribute("lang", "de");
        });
    });

    test.describe("navegador em português", () => {
        test.use({ locale: "pt-BR" });

        test("mantém a Home em português", async ({ page }) => {
            await page.goto("/");
            await page.waitForLoadState("load");

            await expect(page).toHaveURL("/");
        });
    });

    test.describe("navegador em um idioma que o site não tem", () => {
        test.use({ locale: "fr-FR" });

        test("mantém a Home em português", async ({ page }) => {
            await page.goto("/");
            await page.waitForLoadState("load");

            await expect(page).toHaveURL("/");
        });
    });

    test.describe("sem JavaScript", () => {
        test.use({ locale: "en-US", javaScriptEnabled: false });

        test("a Home em português continua sendo servida", async ({ page }) => {
            await page.goto("/");

            await expect(page).toHaveURL("/");
            await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
        });
    });
});

const SLUGS = [
    "cabo-pendulo",
    "cabo-sensor-termopar-tipo-k",
    "termometro-digital-td4a",
    "sensor-de-nivel-rotativo",
    "termometria-thermo",
    "caixas-de-tomadas-inteligentes",
] as const;

const PRODUTOS = [
    {
        prefix: "",
        lang: "pt-BR",
        titulo: "Produtos de termometria para silos",
        sobre: "Sobre o produto",
        orcamento: "Solicitar orçamento",
        voltar: "Voltar aos produtos",
    },
    {
        prefix: "/en",
        lang: "en",
        titulo: "Temperature monitoring products for silos",
        sobre: "About the product",
        orcamento: "Request a quote",
        voltar: "Back to products",
    },
    {
        prefix: "/de",
        lang: "de",
        titulo: "Produkte zur Temperaturmessung für Silos",
        sobre: "Über das Produkt",
        orcamento: "Angebot anfragen",
        voltar: "Zurück zu den Produkten",
    },
] as const;

for (const { prefix, lang, titulo, sobre, orcamento, voltar } of PRODUTOS) {
    test(`Produtos em ${lang}: listagem`, async ({ page }) => {
        await page.goto(`${prefix}/produtos/`);

        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(titulo);
        await expect(page.locator("article.product")).toHaveCount(SLUGS.length);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            "href",
            `${SITE}${prefix}/produtos/`,
        );
        await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);
    });

    for (const slug of SLUGS) {
        test(`Produto ${slug} em ${lang}: página completa`, async ({ page }) => {
            const resposta = await page.goto(`${prefix}/produtos/${slug}/`);

            expect(resposta?.status()).toBe(200);
            await expect(page.locator("html")).toHaveAttribute("lang", lang);
            await expect(page.getByRole("heading", { level: 2, name: sobre })).toBeVisible();
            await expect(
                page.locator("#conteudo").getByRole("link", { name: orcamento }),
            ).toHaveAttribute("href", `${prefix}/orcamento/?produto=${slug}`);
            await expect(
                page.locator("#conteudo").getByRole("link", { name: voltar }),
            ).toHaveAttribute("href", `${prefix}/produtos/`);
        });
    }
}
