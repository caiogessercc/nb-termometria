import { DEFAULT_LOCALE } from "../../i18n/locales.ts";
import type { Locale } from "../../i18n/locales.ts";
import { getScriptMessages } from "../../i18n/script-messages.ts";
import type { QuoteMessages } from "../../i18n/script-messages.ts";
import {
    CAPACITY_UNITS,
    CONTACT_METHODS,
    OTHER_OPTION,
    REQUEST_TYPES,
    UNIT_TYPES,
    localizeOptions,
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
    readonly locale: Locale;
    readonly texts: QuoteMessages;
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

export function createCatalog(
    productNames: Readonly<Record<string, string>>,
    locale: Locale = DEFAULT_LOCALE,
): QuoteCatalog {
    const texts = getScriptMessages(locale).quote;
    return {
        requestTypes: localizeOptions(REQUEST_TYPES, texts.options.requestTypes),
        unitTypes: localizeOptions(UNIT_TYPES, texts.options.unitTypes),
        capacityUnits: localizeOptions(CAPACITY_UNITS, texts.options.capacityUnits),
        contactMethods: localizeOptions(CONTACT_METHODS, texts.options.contactMethods),
        productNames,
        locale,
        texts,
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
    const value = fields.capacityValue.toLocaleString(catalog.texts.formatLocale);
    return `${value} ${findLabel(catalog.capacityUnits, fields.capacityUnit)}`;
}

export function buildSummary(fields: QuoteFields, catalog: QuoteCatalog): SummaryBlock[] {
    const { steps, summary } = catalog.texts;
    const [request, unit, contact] = QUOTE_STEPS;
    const products = describeProducts(fields, catalog);

    const contactRows: SummaryRow[] = [{ label: summary.name, value: fields.name }];
    if (fields.company !== "") {
        contactRows.push({ label: summary.company, value: fields.company });
    }
    contactRows.push(
        { label: summary.phone, value: fields.phone },
        { label: summary.email, value: fields.email },
        {
            label: summary.preferredContact,
            value: findLabel(catalog.contactMethods, fields.contactMethod),
        },
    );
    if (fields.notes !== "") {
        contactRows.push({ label: summary.notes, value: fields.notes });
    }

    return [
        {
            stepId: request.id,
            title: steps.pedido,
            rows: [
                { label: summary.requestType, value: describeRequest(fields, catalog) },
                {
                    label: summary.products,
                    value: products.length > 0 ? products.join(", ") : summary.noneSelected,
                },
            ],
        },
        {
            stepId: unit.id,
            title: steps.unidade,
            rows: [
                {
                    label: summary.unitType,
                    value: describeChoice(catalog.unitTypes, fields.unitType, fields.unitTypeOther),
                },
                { label: summary.quantity, value: String(fields.unitCount) },
                {
                    label: summary.capacity,
                    value: describeCapacity(fields, catalog) || summary.notInformed,
                },
                { label: summary.location, value: `${fields.city}/${fields.state}` },
            ],
        },
        { stepId: contact.id, title: steps.contato, rows: contactRows },
    ];
}
