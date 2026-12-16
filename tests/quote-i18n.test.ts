import { describe, expect, it } from "vitest";
import { fillTemplate, getScriptMessages } from "../src/i18n/script-messages.ts";
import {
    CAPACITY_UNITS,
    CONTACT_METHODS,
    QUOTE_RULES,
    REQUEST_TYPES,
    STATES,
    UNIT_TYPES,
} from "../src/scripts/config/quote.ts";
import type { Locale } from "../src/i18n/locales.ts";
import {
    buildSummary,
    createCatalog,
    describeCapacity,
    describeRequest,
} from "../src/scripts/quote/quote-summary.ts";
import type { QuoteFields } from "../src/scripts/quote/quote-summary.ts";
import { QuoteValidator } from "../src/scripts/quote/quote-validator.ts";

const FIELDS: QuoteFields = {
    requestType: "instalacao-nova",
    requestTypeOther: "",
    productSlugs: [],
    unitType: "silo-metalico",
    unitTypeOther: "",
    unitCount: 2,
    capacityValue: 1500.5,
    capacityUnit: "t",
    city: "Sorriso",
    state: "MT",
    name: "Ana Souza",
    company: "",
    phone: "(66) 99999-9999",
    email: "ana@exemplo.com",
    contactMethod: "email",
    notes: "",
};

function validatorFor(locale: Locale): QuoteValidator {
    return new QuoteValidator({
        requestTypes: REQUEST_TYPES,
        unitTypes: UNIT_TYPES,
        capacityUnits: CAPACITY_UNITS,
        contactMethods: CONTACT_METHODS,
        states: STATES,
        productSlugs: [],
        limits: QUOTE_RULES,
        messages: getScriptMessages(locale),
    });
}

describe("validador do orçamento em outros idiomas", () => {
    it.each(["en", "de"] as const)("usa as mensagens de %s", (locale) => {
        const messages = getScriptMessages(locale);
        const validator = validatorFor(locale);

        expect(validator.validateField("requestType", {})).toBe(
            messages.quote.validation.requestType,
        );
        expect(validator.validateField("unitCount", { unitCount: "100" })).toBe(
            fillTemplate(messages.quote.validation.unitCountRange, { max: QUOTE_RULES.maxUnits }),
        );
        expect(validator.validateField("name", { name: "" })).toBe(
            messages.validation.nameRequired,
        );
    });
});

describe("catálogo e resumo em outros idiomas", () => {
    it("traduz os rótulos das opções", () => {
        expect(describeRequest(FIELDS, createCatalog({}, "en"))).toBe("New installation");
        expect(describeRequest(FIELDS, createCatalog({}, "de"))).toBe(
            getScriptMessages("de").quote.options.requestTypes["instalacao-nova"]?.label,
        );
    });

    it("formata a capacidade com o separador do idioma", () => {
        expect(describeCapacity(FIELDS, createCatalog({}, "en"))).toContain("1,500.5");
        expect(describeCapacity(FIELDS, createCatalog({}, "de"))).toContain("1.500,5");
    });

    it.each(["en", "de"] as const)("o resumo usa os títulos de %s", (locale) => {
        const { steps } = getScriptMessages(locale).quote;
        const titles = buildSummary(FIELDS, createCatalog({}, locale)).map((block) => block.title);

        expect(titles).toEqual([steps.pedido, steps.unidade, steps.contato]);
    });
});
