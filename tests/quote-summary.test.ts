import { describe, expect, it } from "vitest";
import {
    buildSummary,
    createCatalog,
    describeCapacity,
    describeProducts,
    describeRequest,
    describeUnits,
} from "../src/scripts/quote/quote-summary.ts";
import type { QuoteFields, SummaryBlock } from "../src/scripts/quote/quote-summary.ts";

const catalog = createCatalog({ "cabo-pendulo": "Cabo Pêndulo" });

const FIELDS: QuoteFields = {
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

function blockAt(blocks: readonly SummaryBlock[], index: number): SummaryBlock {
    const block = blocks[index];
    if (!block) {
        throw new RangeError(`O resumo não tem o bloco ${index}.`);
    }
    return block;
}

function rowsAt(blocks: readonly SummaryBlock[], index: number): Record<string, string> {
    return Object.fromEntries(blockAt(blocks, index).rows.map((row) => [row.label, row.value]));
}

describe("descrições", () => {
    it("traduz ids para rótulos", () => {
        expect(describeRequest(FIELDS, catalog)).toBe("Instalação nova");
        expect(describeUnits(FIELDS, catalog)).toBe("2 × Silo metálico");
        expect(describeProducts(FIELDS, catalog)).toEqual(["Cabo Pêndulo"]);
        expect(describeCapacity(FIELDS, catalog)).toBe("1.500,5 toneladas (t)");
    });

    it("junta a descrição quando a opção é 'Outro'", () => {
        const other = { ...FIELDS, requestType: "outro", requestTypeOther: "Silo-bolsa" };
        expect(describeRequest(other, catalog)).toBe("Outro: Silo-bolsa");
    });

    it("não quebra com ids desconhecidos", () => {
        const unknown = { ...FIELDS, requestType: "novo-tipo", productSlugs: ["sem-nome"] };
        expect(describeRequest(unknown, catalog)).toBe("novo-tipo");
        expect(describeProducts(unknown, catalog)).toEqual(["sem-nome"]);
    });

    it("devolve vazio sem capacidade", () => {
        const none = { ...FIELDS, capacityValue: null, capacityUnit: "" };
        expect(describeCapacity(none, catalog)).toBe("");
    });
});

describe("buildSummary", () => {
    it("monta um bloco por etapa, na ordem do formulário", () => {
        const blocks = buildSummary(FIELDS, catalog);

        expect(blocks.map((block) => block.stepId)).toEqual(["pedido", "unidade", "contato"]);
        expect(rowsAt(blocks, 0)).toEqual({
            "Tipo de pedido": "Instalação nova",
            Produtos: "Cabo Pêndulo",
        });
        expect(rowsAt(blocks, 1)).toEqual({
            "Tipo de unidade": "Silo metálico",
            Quantidade: "2",
            Capacidade: "1.500,5 toneladas (t)",
            Local: "Sorriso/MT",
        });
    });

    it("omite empresa e observações vazias", () => {
        const contact = rowsAt(buildSummary(FIELDS, catalog), 2);

        expect(Object.keys(contact)).toEqual(["Nome", "Telefone", "E-mail", "Contato preferido"]);
        expect(contact["Contato preferido"]).toBe("Telefone");
    });

    it("mostra empresa e observações quando existem", () => {
        const full = { ...FIELDS, company: "Fazenda Boa Vista", notes: "Colheita em março." };
        const contact = rowsAt(buildSummary(full, catalog), 2);

        expect(contact.Empresa).toBe("Fazenda Boa Vista");
        expect(contact["Observações"]).toBe("Colheita em março.");
    });

    it("usa textos claros quando faltam produtos e capacidade", () => {
        const empty = { ...FIELDS, productSlugs: [], capacityValue: null, capacityUnit: "" };
        const blocks = buildSummary(empty, catalog);

        expect(rowsAt(blocks, 0).Produtos).toBe("Nenhum selecionado");
        expect(rowsAt(blocks, 1).Capacidade).toBe("Não informada");
    });
});
