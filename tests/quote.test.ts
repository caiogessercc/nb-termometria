import { describe, expect, it } from "vitest";
import {
    CAPACITY_UNITS,
    CONTACT_METHODS,
    QUOTE_RULES,
    REQUEST_TYPES,
    STATES,
    UNIT_TYPES,
} from "../src/scripts/config/quote.ts";
import { Quote, generateProtocol } from "../src/scripts/quote/quote.ts";
import { QUOTE_STEPS, QuoteValidator, parseDecimal } from "../src/scripts/quote/quote-validator.ts";
import type { QuoteInput } from "../src/scripts/quote/quote-validator.ts";

const validator = new QuoteValidator({
    requestTypes: REQUEST_TYPES,
    unitTypes: UNIT_TYPES,
    capacityUnits: CAPACITY_UNITS,
    contactMethods: CONTACT_METHODS,
    states: STATES,
    productSlugs: ["cabo-pendulo"],
    limits: QUOTE_RULES,
});

const VALID: QuoteInput = {
    requestType: "instalacao-nova",
    productSlugs: ["cabo-pendulo"],
    unitType: "silo-metalico",
    unitCount: "2",
    capacityValue: "1500,5",
    capacityUnit: "t",
    city: "Sorriso",
    state: "MT",
    name: "Maria da Silva",
    phone: "(66) 99999-1234",
    email: "maria@example.com",
    contactMethod: "telefone",
};

describe("QuoteValidator", () => {
    it("aceita um pedido completo", () => {
        expect(validator.validate(VALID)).toEqual({});
    });

    it("exige os campos obrigatórios de cada etapa", () => {
        const errors = validator.validate({});
        expect(Object.keys(errors)).toEqual(
            expect.arrayContaining([
                "requestType",
                "unitType",
                "unitCount",
                "city",
                "state",
                "name",
                "phone",
                "email",
                "contactMethod",
            ]),
        );
        expect(errors.capacityValue).toBeUndefined();
        expect(errors.notes).toBeUndefined();
    });

    it("pede a descrição só quando a opção é 'Outro'", () => {
        expect(validator.validate({ ...VALID, requestType: "outro" }).requestTypeOther).toBe(
            "Descreva o que você precisa.",
        );
        expect(
            validator.validate({ ...VALID, requestType: "outro", requestTypeOther: "Silo-bolsa" }),
        ).toEqual({});
        expect(validator.validate({ ...VALID, unitType: "outro" }).unitTypeOther).toBe(
            "Descreva o tipo de unidade.",
        );
    });

    it("limita o tamanho da descrição de 'Outro'", () => {
        const errors = validator.validate({
            ...VALID,
            requestType: "outro",
            requestTypeOther: "x".repeat(QUOTE_RULES.otherMaxLength + 1),
        });
        expect(errors.requestTypeOther).toContain("120");
    });

    it("exige a unidade da capacidade quando há valor", () => {
        const errors = validator.validate({ ...VALID, capacityUnit: "" });
        expect(errors.capacityUnit).toBe("Escolha a unidade da capacidade.");
        expect(validator.validate({ ...VALID, capacityValue: "", capacityUnit: "" })).toEqual({});
    });

    it("rejeita capacidade inválida", () => {
        expect(validator.validate({ ...VALID, capacityValue: "abc" }).capacityValue).toBeDefined();
        expect(validator.validate({ ...VALID, capacityValue: "0" }).capacityValue).toBeDefined();
        expect(validator.validate({ ...VALID, capacityValue: "-5" }).capacityValue).toBeDefined();
    });

    it("valida quantidade, estado e produtos", () => {
        expect(validator.validate({ ...VALID, unitCount: "0" }).unitCount).toBeDefined();
        expect(validator.validate({ ...VALID, unitCount: "1,5" }).unitCount).toBeDefined();
        expect(validator.validate({ ...VALID, unitCount: "100" }).unitCount).toBeDefined();
        expect(validator.validate({ ...VALID, state: "XX" }).state).toBe("Escolha o estado.");
        expect(validator.validate({ ...VALID, productSlugs: ["inexistente"] }).productSlugs).toBe(
            "Escolha apenas produtos da lista.",
        );
    });

    it("valida só os campos de uma etapa", () => {
        const [pedido, unidade] = QUOTE_STEPS;
        expect(Object.keys(validator.validate({}, pedido.fields))).toEqual(["requestType"]);
        expect(Object.keys(validator.validate({}, unidade.fields))).toEqual(
            expect.arrayContaining(["unitType", "unitCount", "city", "state"]),
        );
    });
});

describe("parseDecimal", () => {
    it("aceita vírgula e ponto", () => {
        expect(parseDecimal("1500,5")).toBe(1500.5);
        expect(parseDecimal("1500.5")).toBe(1500.5);
        expect(parseDecimal(" 20 ")).toBe(20);
    });

    it("rejeita formatos ambíguos", () => {
        expect(parseDecimal("1.500,5")).toBeNull();
        expect(parseDecimal("1,5,5")).toBeNull();
        expect(parseDecimal("")).toBeNull();
    });
});

describe("Quote", () => {
    const fields = {
        requestType: "instalacao-nova",
        requestTypeOther: "",
        productSlugs: ["cabo-pendulo"],
        unitType: "silo-metalico",
        unitTypeOther: "",
        unitCount: 2,
        capacityValue: 1500.5,
        capacityUnit: "t",
        city: "Sorriso",
        state: "MT",
        name: "Maria da Silva",
        company: "",
        phone: "(66) 99999-1234",
        email: "maria@example.com",
        contactMethod: "telefone",
        notes: "",
    };

    it("gera id, protocolo e data na criação", () => {
        const now = new Date("2026-12-11T12:00:00Z");
        const quote = Quote.create(fields, now);
        expect(quote.id).not.toBe("");
        expect(quote.protocol).toMatch(/^ORC-20261211-[A-Z2-9]{4}$/);
        expect(quote.createdAt).toBe("2026-12-11T12:00:00.000Z");
        expect(quote.status).toBe("local");
    });

    it("sobrevive ao ciclo JSON", () => {
        const quote = Quote.create(fields);
        const restored = Quote.fromJSON(JSON.parse(JSON.stringify(quote)));
        expect(restored?.toJSON()).toEqual(quote.toJSON());
    });

    it("rejeita dados corrompidos", () => {
        const quote = Quote.create(fields).toJSON();
        expect(Quote.fromJSON(null)).toBeNull();
        expect(Quote.fromJSON({ ...quote, id: "" })).toBeNull();
        expect(Quote.fromJSON({ ...quote, unitCount: "2" })).toBeNull();
        expect(Quote.fromJSON({ ...quote, status: "outro" })).toBeNull();
        expect(Quote.fromJSON({ ...quote, productSlugs: [1] })).toBeNull();
    });

    it("gera protocolos diferentes", () => {
        expect(generateProtocol()).not.toBe(generateProtocol());
    });
});
