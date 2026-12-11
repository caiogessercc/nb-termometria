import {
    isEmpty,
    validateEmail,
    validateName,
    validateNotes,
    validatePhone,
} from "../booking/field-rules.ts";
import { OTHER_OPTION } from "../config/quote.ts";
import type { QuoteLimits } from "../config/quote.ts";

export const QUOTE_FIELDS = [
    "requestType",
    "requestTypeOther",
    "productSlugs",
    "unitType",
    "unitTypeOther",
    "unitCount",
    "capacityValue",
    "capacityUnit",
    "city",
    "state",
    "name",
    "company",
    "phone",
    "email",
    "contactMethod",
    "notes",
] as const;

export type QuoteField = (typeof QUOTE_FIELDS)[number];
export type QuoteErrors = Partial<Record<QuoteField, string>>;
export type QuoteInput = Partial<Record<Exclude<QuoteField, "productSlugs">, string>> & {
    productSlugs?: readonly string[];
};

export interface QuoteStep {
    readonly id: string;
    readonly title: string;
    readonly fields: readonly QuoteField[];
}

export const QUOTE_STEPS = [
    {
        id: "pedido",
        title: "O pedido",
        fields: ["requestType", "requestTypeOther", "productSlugs"],
    },
    {
        id: "unidade",
        title: "A unidade",
        fields: [
            "unitType",
            "unitTypeOther",
            "unitCount",
            "capacityValue",
            "capacityUnit",
            "city",
            "state",
        ],
    },
    {
        id: "contato",
        title: "Seus dados",
        fields: ["name", "company", "phone", "email", "contactMethod", "notes"],
    },
] as const satisfies readonly QuoteStep[];

export interface QuoteValidatorOptions {
    readonly requestTypes: readonly { readonly id: string }[];
    readonly unitTypes: readonly { readonly id: string }[];
    readonly capacityUnits: readonly { readonly id: string }[];
    readonly contactMethods: readonly { readonly id: string }[];
    readonly states: readonly string[];
    readonly productSlugs: readonly string[];
    readonly limits: QuoteLimits;
}

type Rule = (data: QuoteInput) => string;

const INTEGER = /^\d+$/;
const DECIMAL = /^\d+(?:[.,]\d{1,2})?$/;
const MIN_CITY_LENGTH = 2;

function clean(value: string | undefined): string {
    return (value ?? "").trim();
}

function ids(options: readonly { readonly id: string }[]): readonly string[] {
    return options.map(({ id }) => id);
}

function validateChoice(value: string | undefined, allowed: readonly string[], message: string) {
    return allowed.includes(clean(value)) ? "" : message;
}

function validateOther(
    choice: string | undefined,
    description: string | undefined,
    maxLength: number,
    message: string,
): string {
    if (clean(choice) !== OTHER_OPTION) {
        return "";
    }
    const text = clean(description);
    if (text === "") {
        return message;
    }
    return text.length > maxLength ? `Use até ${maxLength} caracteres.` : "";
}

/**
 * Converte um número no formato brasileiro ("1500", "1500,5", "1500.5").
 * @returns o número, ou null se o texto não for um decimal simples
 */
export function parseDecimal(value: string): number | null {
    const text = value.trim();
    return DECIMAL.test(text) ? Number(text.replace(",", ".")) : null;
}

function validateUnitCount(value: string | undefined, maxUnits: number): string {
    const text = clean(value);
    if (text === "") {
        return "Informe a quantidade de unidades.";
    }
    if (!INTEGER.test(text)) {
        return "Use apenas números inteiros.";
    }
    const count = Number(text);
    return count >= 1 && count <= maxUnits ? "" : `Informe um valor de 1 a ${maxUnits}.`;
}

function validateCapacityValue(value: string | undefined, maxCapacity: number): string {
    const text = clean(value);
    if (text === "") {
        return "";
    }
    const capacity = parseDecimal(text);
    if (capacity === null) {
        return "Use números, com vírgula ou ponto nos decimais. Exemplo: 1500,5.";
    }
    return capacity > 0 && capacity <= maxCapacity
        ? ""
        : `Informe um valor maior que zero, até ${maxCapacity}.`;
}

function validateCity(value: string | undefined, maxLength: number): string {
    const text = clean(value);
    if (text === "") {
        return "Informe a cidade.";
    }
    if (text.length < MIN_CITY_LENGTH) {
        return "Cidade inválida.";
    }
    return text.length > maxLength ? `Use até ${maxLength} caracteres.` : "";
}

function isQuoteField(field: string): field is QuoteField {
    return (QUOTE_FIELDS as readonly string[]).includes(field);
}

export class QuoteValidator {
    readonly #rules: Readonly<Record<QuoteField, Rule>>;

    constructor(options: QuoteValidatorOptions) {
        const { limits, productSlugs } = options;
        const requestTypes = ids(options.requestTypes);
        const unitTypes = ids(options.unitTypes);
        const capacityUnits = ids(options.capacityUnits);
        const contactMethods = ids(options.contactMethods);

        this.#rules = {
            requestType: (data) =>
                validateChoice(data.requestType, requestTypes, "Escolha o tipo de pedido."),
            requestTypeOther: (data) =>
                validateOther(
                    data.requestType,
                    data.requestTypeOther,
                    limits.otherMaxLength,
                    "Descreva o que você precisa.",
                ),
            productSlugs: (data) =>
                (data.productSlugs ?? []).every((slug) => productSlugs.includes(slug))
                    ? ""
                    : "Escolha apenas produtos da lista.",
            unitType: (data) =>
                validateChoice(data.unitType, unitTypes, "Escolha o tipo de unidade armazenadora."),
            unitTypeOther: (data) =>
                validateOther(
                    data.unitType,
                    data.unitTypeOther,
                    limits.otherMaxLength,
                    "Descreva o tipo de unidade.",
                ),
            unitCount: (data) => validateUnitCount(data.unitCount, limits.maxUnits),
            capacityValue: (data) => validateCapacityValue(data.capacityValue, limits.maxCapacity),
            capacityUnit: (data) =>
                clean(data.capacityValue) === ""
                    ? ""
                    : validateChoice(
                          data.capacityUnit,
                          capacityUnits,
                          "Escolha a unidade da capacidade.",
                      ),
            city: (data) => validateCity(data.city, limits.cityMaxLength),
            state: (data) => validateChoice(data.state, options.states, "Escolha o estado."),
            name: (data) => validateName(data.name),
            company: (data) =>
                clean(data.company).length > limits.companyMaxLength
                    ? `Use até ${limits.companyMaxLength} caracteres.`
                    : "",
            phone: (data) => validatePhone(data.phone),
            email: (data) => validateEmail(data.email),
            contactMethod: (data) =>
                validateChoice(
                    data.contactMethod,
                    contactMethods,
                    "Escolha como prefere ser contatado.",
                ),
            notes: (data) =>
                isEmpty(data.notes) ? "" : validateNotes(data.notes, limits.notesMaxLength),
        };
    }

    /** @returns Mensagem de erro, ou "" se o campo for válido. */
    validateField(field: string, data: QuoteInput): string {
        return isQuoteField(field) ? this.#rules[field](data) : "";
    }

    /**
     * @param data valores dos campos
     * @param fields campos a validar (todos, se omitido)
     * @returns Só os campos com erro.
     */
    validate(data: QuoteInput, fields: readonly QuoteField[] = QUOTE_FIELDS): QuoteErrors {
        const errors: QuoteErrors = {};
        for (const field of fields) {
            const message = this.validateField(field, data);
            if (message) {
                errors[field] = message;
            }
        }
        return errors;
    }
}
