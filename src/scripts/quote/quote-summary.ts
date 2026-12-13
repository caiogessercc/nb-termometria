import {
    CAPACITY_UNITS,
    CONTACT_METHODS,
    OTHER_OPTION,
    REQUEST_TYPES,
    UNIT_TYPES,
} from "../config/quote.ts";
import type { QuoteOption } from "../config/quote.ts";
import type { QuoteData } from "./quote.ts";
import { QUOTE_STEPS } from "./quote-validator.ts";

export type QuoteFields = Omit<
    QuoteData,
    "id" | "protocol" | "schemaVersion" | "status" | "createdAt"
>;

export interface QuoteCatalog {
    readonly requestTypes: readonly QuoteOption[];
    readonly unitTypes: readonly QuoteOption[];
    readonly capacityUnits: readonly QuoteOption[];
    readonly contactMethods: readonly QuoteOption[];
    readonly productNames: Readonly<Record<string, string>>;
}

export interface SummaryRow {
    readonly label: string;
    readonly value: string;
}

export interface SummaryBlock {
    readonly stepId: string;
    readonly title: string;
    readonly rows: readonly SummaryRow[];
}

const NOT_INFORMED = "Não informada";

export function createCatalog(productNames: Readonly<Record<string, string>>): QuoteCatalog {
    return {
        requestTypes: REQUEST_TYPES,
        unitTypes: UNIT_TYPES,
        capacityUnits: CAPACITY_UNITS,
        contactMethods: CONTACT_METHODS,
        productNames,
    };
}

function findLabel(options: readonly QuoteOption[], id: string): string {
    return options.find((option) => option.id === id)?.label ?? id;
}

function describeChoice(options: readonly QuoteOption[], id: string, other: string): string {
    const label = findLabel(options, id);
    return id === OTHER_OPTION && other !== "" ? `${label}: ${other}` : label;
}

export function describeRequest(fields: QuoteFields, catalog: QuoteCatalog): string {
    return describeChoice(catalog.requestTypes, fields.requestType, fields.requestTypeOther);
}

export function describeUnits(fields: QuoteFields, catalog: QuoteCatalog): string {
    const type = describeChoice(catalog.unitTypes, fields.unitType, fields.unitTypeOther);
    return `${fields.unitCount} × ${type}`;
}

export function describeProducts(fields: QuoteFields, catalog: QuoteCatalog): string[] {
    return fields.productSlugs.map((slug) => catalog.productNames[slug] ?? slug);
}

export function describeCapacity(fields: QuoteFields, catalog: QuoteCatalog): string {
    if (fields.capacityValue === null) {
        return "";
    }
    const value = fields.capacityValue.toLocaleString("pt-BR");
    return `${value} ${findLabel(catalog.capacityUnits, fields.capacityUnit)}`;
}

/**
 * Monta o resumo do orçamento, um bloco por etapa do formulário.
 * @param fields dados já normalizados
 * @param catalog tabelas de rótulos
 */
export function buildSummary(fields: QuoteFields, catalog: QuoteCatalog): SummaryBlock[] {
    const [request, unit, contact] = QUOTE_STEPS;
    const products = describeProducts(fields, catalog);

    const contactRows: SummaryRow[] = [{ label: "Nome", value: fields.name }];
    if (fields.company !== "") {
        contactRows.push({ label: "Empresa", value: fields.company });
    }
    contactRows.push(
        { label: "Telefone", value: fields.phone },
        { label: "E-mail", value: fields.email },
        {
            label: "Contato preferido",
            value: findLabel(catalog.contactMethods, fields.contactMethod),
        },
    );
    if (fields.notes !== "") {
        contactRows.push({ label: "Observações", value: fields.notes });
    }

    return [
        {
            stepId: request.id,
            title: request.title,
            rows: [
                { label: "Tipo de pedido", value: describeRequest(fields, catalog) },
                {
                    label: "Produtos",
                    value: products.length > 0 ? products.join(", ") : "Nenhum selecionado",
                },
            ],
        },
        {
            stepId: unit.id,
            title: unit.title,
            rows: [
                {
                    label: "Tipo de unidade",
                    value: describeChoice(catalog.unitTypes, fields.unitType, fields.unitTypeOther),
                },
                { label: "Quantidade", value: String(fields.unitCount) },
                {
                    label: "Capacidade",
                    value: describeCapacity(fields, catalog) || NOT_INFORMED,
                },
                { label: "Local", value: `${fields.city}/${fields.state}` },
            ],
        },
        { stepId: contact.id, title: contact.title, rows: contactRows },
    ];
}
