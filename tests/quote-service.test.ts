import { describe, expect, it } from "vitest";
import {
    CAPACITY_UNITS,
    CONTACT_METHODS,
    QUOTE_RULES,
    REQUEST_TYPES,
    STATES,
    UNIT_TYPES,
} from "../src/scripts/config/quote.ts";
import { QuoteError } from "../src/scripts/quote/quote-error.ts";
import { LocalQuoteRepository } from "../src/scripts/quote/quote-repository.ts";
import { QuoteService } from "../src/scripts/quote/quote-service.ts";
import { QuoteValidator } from "../src/scripts/quote/quote-validator.ts";
import type { QuoteInput } from "../src/scripts/quote/quote-validator.ts";
import { createMemoryStorage } from "../src/scripts/utils/storage.ts";
import type { KeyValueStorage } from "../src/scripts/utils/storage.ts";

const VALID: QuoteInput = {
    requestType: "instalacao-nova",
    productSlugs: ["cabo-pendulo", "cabo-pendulo"],
    unitType: "silo-metalico",
    unitCount: " 2 ",
    capacityValue: "1500,5",
    capacityUnit: "t",
    city: "  Sorriso ",
    state: "MT",
    name: "Maria da Silva",
    phone: "(66) 99999-1234",
    email: " Maria@Example.COM ",
    contactMethod: "telefone",
};

function createService(storage: KeyValueStorage | null = createMemoryStorage()) {
    const validator = new QuoteValidator({
        requestTypes: REQUEST_TYPES,
        unitTypes: UNIT_TYPES,
        capacityUnits: CAPACITY_UNITS,
        contactMethods: CONTACT_METHODS,
        states: STATES,
        productSlugs: ["cabo-pendulo"],
        limits: QUOTE_RULES,
    });
    const repository = new LocalQuoteRepository(storage, QUOTE_RULES.storageKey);
    return new QuoteService({ repository, validator });
}

async function captureError(promise: Promise<unknown>): Promise<QuoteError> {
    const error = await promise.then(
        () => null,
        (reason: unknown) => reason,
    );
    if (!(error instanceof QuoteError)) {
        throw new TypeError("Era esperado um QuoteError.");
    }
    return error;
}

describe("QuoteService.submit", () => {
    it("salva e normaliza os dados", async () => {
        const service = createService();
        const quote = await service.submit(VALID);

        expect(quote.email).toBe("maria@example.com");
        expect(quote.city).toBe("Sorriso");
        expect(quote.unitCount).toBe(2);
        expect(quote.capacityValue).toBe(1500.5);
        expect(quote.productSlugs).toEqual(["cabo-pendulo"]);
        expect(await service.list()).toHaveLength(1);
    });

    it("descarta a descrição quando a opção não é 'Outro'", async () => {
        const quote = await createService().submit({
            ...VALID,
            requestTypeOther: "texto que sobrou",
            unitTypeOther: "texto que sobrou",
        });
        expect(quote.requestTypeOther).toBe("");
        expect(quote.unitTypeOther).toBe("");
    });

    it("guarda a descrição quando a opção é 'Outro'", async () => {
        const quote = await createService().submit({
            ...VALID,
            requestType: "outro",
            requestTypeOther: " Silo-bolsa ",
        });
        expect(quote.requestTypeOther).toBe("Silo-bolsa");
    });

    it("não guarda unidade de capacidade sem valor", async () => {
        const quote = await createService().submit({ ...VALID, capacityValue: "" });
        expect(quote.capacityValue).toBeNull();
        expect(quote.capacityUnit).toBe("");
    });

    it("lança QuoteError com os campos inválidos e não salva", async () => {
        const service = createService();
        const error = await captureError(service.submit({ ...VALID, email: "x", state: "XX" }));

        expect(error.errors.email).toBeDefined();
        expect(error.errors.state).toBeDefined();
        expect(await service.list()).toHaveLength(0);
    });

    it("avisa quando não consegue gravar", async () => {
        const full: KeyValueStorage = {
            getItem: () => null,
            setItem: () => {
                throw new Error("cheio");
            },
            removeItem: () => undefined,
        };
        const error = await captureError(createService(full).submit(VALID));
        expect(error.errors.form).toBe("Não foi possível salvar o orçamento neste navegador.");
    });
});

describe("QuoteService (consulta e remoção)", () => {
    it("lista os mais recentes primeiro", async () => {
        const service = createService();
        const first = await service.submit(VALID, new Date("2026-12-10T10:00:00Z"));
        const second = await service.submit(VALID, new Date("2026-12-11T10:00:00Z"));

        const ids = (await service.list()).map((quote) => quote.id);
        expect(ids).toEqual([second.id, first.id]);
    });

    it("busca e remove por id", async () => {
        const service = createService();
        const quote = await service.submit(VALID);

        expect((await service.find(quote.id))?.protocol).toBe(quote.protocol);
        expect(await service.find("inexistente")).toBeNull();
        expect(await service.remove(quote.id)).toBe(true);
        expect(await service.remove(quote.id)).toBe(false);
        expect(await service.list()).toHaveLength(0);
    });

    it("ignora dados corrompidos no armazenamento", async () => {
        const storage = createMemoryStorage();
        storage.setItem(QUOTE_RULES.storageKey, "{não é json");
        expect(await createService(storage).list()).toEqual([]);

        storage.setItem(QUOTE_RULES.storageKey, JSON.stringify([{ id: "x" }, 42]));
        expect(await createService(storage).list()).toEqual([]);
    });
});
