import { DEFAULT_VALIDATION, fillTemplate } from "../../i18n/script-messages.ts";
import type { ValidationMessages } from "../../i18n/script-messages.ts";
import { isEmpty, validateEmail, validateName } from "./field-rules.ts";
import { validatePhone } from "./phone.ts";

export const SUBJECT_VALUES = ["duvidas", "sugestoes", "reclamacoes", "outro"] as const;
export const MESSAGE_MIN_LENGTH = 10;
export const MESSAGE_MAX_LENGTH = 1000;

interface MessageLimits {
    minLength?: number;
    maxLength?: number;
}

type ContactRule = (value: unknown, messages: ValidationMessages) => string;

export function validateOptionalPhone(
    value: unknown,
    messages: ValidationMessages = DEFAULT_VALIDATION,
): string {
    return validatePhone(value, { required: false, messages });
}

export function validateSubject(
    value: unknown,
    allowed: readonly string[] = SUBJECT_VALUES,
    messages: ValidationMessages = DEFAULT_VALIDATION,
): string {
    return typeof value === "string" && allowed.includes(value) ? "" : messages.subjectInvalid;
}

export function validateMessage(
    value: unknown,
    { minLength = MESSAGE_MIN_LENGTH, maxLength = MESSAGE_MAX_LENGTH }: MessageLimits = {},
    messages: ValidationMessages = DEFAULT_VALIDATION,
): string {
    if (isEmpty(value)) {
        return messages.messageRequired;
    }
    const length = String(value).trim().length;
    if (length < minLength) {
        return fillTemplate(messages.messageTooShort, { min: minLength });
    }
    if (length > maxLength) {
        return fillTemplate(messages.messageTooLong, { max: maxLength });
    }
    return "";
}

const CONTACT_RULES = {
    nome: validateName,
    email: validateEmail,
    telefone: validateOptionalPhone,
    assunto: (value, messages) => validateSubject(value, SUBJECT_VALUES, messages),
    mensagem: (value, messages) => validateMessage(value, {}, messages),
} satisfies Record<string, ContactRule>;

export type ContactField = keyof typeof CONTACT_RULES;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const CONTACT_FIELDS = Object.freeze(Object.keys(CONTACT_RULES) as ContactField[]);

function isContactField(field: string): field is ContactField {
    return Object.hasOwn(CONTACT_RULES, field);
}

export function validateContactField(
    field: string,
    value: unknown,
    messages: ValidationMessages = DEFAULT_VALIDATION,
): string {
    return isContactField(field) ? CONTACT_RULES[field](value, messages) : "";
}

export function validateContactForm(
    values: Partial<Record<ContactField, unknown>>,
    messages: ValidationMessages = DEFAULT_VALIDATION,
): ContactErrors {
    const errors: ContactErrors = {};
    for (const field of CONTACT_FIELDS) {
        const message = validateContactField(field, values[field], messages);
        if (message) {
            errors[field] = message;
        }
    }
    return errors;
}
