import { DEFAULT_SCRIPT_MESSAGES, fillTemplate } from "../../i18n/script-messages.ts";
import type { QuoteMessages, ScriptMessages } from "../../i18n/script-messages.ts";
import {
    isEmpty,
    validateEmail,
    validateName,
    validateNotes,
    validatePhone,
} from "../utils/field-rules.ts";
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
    readonly messages?: Pick<ScriptMessages, "validation" | "quote">;
}

type Rule = (data: QuoteInput) => string;
type Texts = QuoteMessages["validation"];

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
    required: string,
    tooLong: string,
): string {
    if (clean(choice) !== OTHER_OPTION) {
        return "";
    }
    const text = clean(description);
    if (text === "") {
        return required;
    }
    return text.length > maxLength ? fillTemplate(tooLong, { max: maxLength }) : "";
}

export function parseDecimal(value: string): number | null {
    const text = value.trim();
    return DECIMAL.test(text) ? Number(text.replace(",", ".")) : null;
}

function validateUnitCount(value: string | undefined, maxUnits: number, texts: Texts): string {
    const text = clean(value);
    if (text === "") {
        return texts.unitCountRequired;
    }
    if (!INTEGER.test(text)) {
        return texts.unitCountInteger;
    }
    const count = Number(text);
    return count >= 1 && count <= maxUnits
        ? ""
        : fillTemplate(texts.unitCountRange, { max: maxUnits });
}

function validateCapacityValue(
    value: string | undefined,
    maxCapacity: number,
    texts: Texts,
): string {
    const text = clean(value);
    if (text === "") {
        return "";
    }
    const capacity = parseDecimal(text);
    if (capacity === null) {
        return texts.capacityFormat;
    }
    return capacity > 0 && capacity <= maxCapacity
        ? ""
        : fillTemplate(texts.capacityRange, { max: maxCapacity });
}

function validateCity(value: string | undefined, maxLength: number, texts: Texts): string {
    const text = clean(value);
    if (text === "") {
        return texts.cityRequired;
    }
    if (text.length < MIN_CITY_LENGTH) {
        return texts.cityInvalid;
    }
    return text.length > maxLength ? fillTemplate(texts.tooLong, { max: maxLength }) : "";
}

function isQuoteField(field: string): field is QuoteField {
    return (QUOTE_FIELDS as readonly string[]).includes(field);
}

export class QuoteValidator {
    readonly #rules: Readonly<Record<QuoteField, Rule>>;

    constructor(options: QuoteValidatorOptions) {
        const { limits, productSlugs } = options;
        const { validation, quote } = options.messages ?? DEFAULT_SCRIPT_MESSAGES;
        const texts = quote.validation;
        const requestTypes = ids(options.requestTypes);
        const unitTypes = ids(options.unitTypes);
        const capacityUnits = ids(options.capacityUnits);
        const contactMethods = ids(options.contactMethods);

        this.#rules = {
            requestType: (data) =>
                validateChoice(data.requestType, requestTypes, texts.requestType),
            requestTypeOther: (data) =>
                validateOther(
                    data.requestType,
                    data.requestTypeOther,
                    limits.otherMaxLength,
                    texts.requestTypeOther,
                    texts.tooLong,
                ),
            productSlugs: (data) =>
                (data.productSlugs ?? []).every((slug) => productSlugs.includes(slug))
                    ? ""
                    : texts.productSlugs,
            unitType: (data) => validateChoice(data.unitType, unitTypes, texts.unitType),
            unitTypeOther: (data) =>
                validateOther(
                    data.unitType,
                    data.unitTypeOther,
                    limits.otherMaxLength,
                    texts.unitTypeOther,
                    texts.tooLong,
                ),
            unitCount: (data) => validateUnitCount(data.unitCount, limits.maxUnits, texts),
            capacityValue: (data) =>
                validateCapacityValue(data.capacityValue, limits.maxCapacity, texts),
            capacityUnit: (data) =>
                clean(data.capacityValue) === ""
                    ? ""
                    : validateChoice(data.capacityUnit, capacityUnits, texts.capacityUnit),
            city: (data) => validateCity(data.city, limits.cityMaxLength, texts),
            state: (data) => validateChoice(data.state, options.states, texts.state),
            name: (data) => validateName(data.name, validation),
            company: (data) =>
                clean(data.company).length > limits.companyMaxLength
                    ? fillTemplate(texts.tooLong, { max: limits.companyMaxLength })
                    : "",
            phone: (data) => validatePhone(data.phone, validation),
            email: (data) => validateEmail(data.email, validation),
            contactMethod: (data) =>
                validateChoice(data.contactMethod, contactMethods, texts.contactMethod),
            notes: (data) =>
                isEmpty(data.notes)
                    ? ""
                    : validateNotes(data.notes, limits.notesMaxLength, validation),
        };
    }

    validateField(field: string, data: QuoteInput): string {
        return isQuoteField(field) ? this.#rules[field](data) : "";
    }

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
