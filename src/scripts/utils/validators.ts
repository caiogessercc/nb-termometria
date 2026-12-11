import { isEmpty, validateEmail, validateName } from "../booking/field-rules.js";
import { validatePhone } from "./phone.ts";

export const SUBJECT_VALUES = ["duvidas", "sugestoes", "reclamacoes", "outro"] as const;
export const MESSAGE_MIN_LENGTH = 10;
export const MESSAGE_MAX_LENGTH = 1000;

interface MessageLimits {
    minLength?: number;
    maxLength?: number;
}

/**
 * Telefone opcional, com ou sem +55.
 * @param value valor do campo
 */
export function validateOptionalPhone(value: unknown): string {
    return validatePhone(value, { required: false });
}

/**
 * @param value valor do campo
 * @param allowed assuntos aceitos
 */
export function validateSubject(
    value: unknown,
    allowed: readonly string[] = SUBJECT_VALUES,
): string {
    return typeof value === "string" && allowed.includes(value) ? "" : "Escolha um assunto.";
}

/**
 * @param value valor do campo
 * @param limits tamanho mínimo e máximo, em caracteres
 */
export function validateMessage(
    value: unknown,
    { minLength = MESSAGE_MIN_LENGTH, maxLength = MESSAGE_MAX_LENGTH }: MessageLimits = {},
): string {
    if (isEmpty(value)) {
        return "Escreva sua mensagem.";
    }
    const length = String(value).trim().length;
    if (length < minLength) {
        return `Escreva pelo menos ${minLength} caracteres.`;
    }
    if (length > maxLength) {
        return `A mensagem pode ter até ${maxLength} caracteres.`;
    }
    return "";
}

const CONTACT_RULES = {
    nome: validateName,
    email: validateEmail,
    telefone: validateOptionalPhone,
    assunto: validateSubject,
    mensagem: validateMessage,
} satisfies Record<string, (value: unknown) => string>;

export type ContactField = keyof typeof CONTACT_RULES;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const CONTACT_FIELDS = Object.freeze(Object.keys(CONTACT_RULES) as ContactField[]);

function isContactField(field: string): field is ContactField {
    return Object.hasOwn(CONTACT_RULES, field);
}

/**
 * @param field nome do campo
 * @param value valor do campo
 * @returns Mensagem de erro, ou "" se o valor for válido.
 */
export function validateContactField(field: string, value: unknown): string {
    return isContactField(field) ? CONTACT_RULES[field](value) : "";
}

/**
 * @param values valores dos campos, indexados pelo nome
 * @returns Só os campos com erro.
 */
export function validateContactForm(values: Partial<Record<ContactField, unknown>>): ContactErrors {
    const errors: ContactErrors = {};
    for (const field of CONTACT_FIELDS) {
        const message = validateContactField(field, values[field]);
        if (message) {
            errors[field] = message;
        }
    }
    return errors;
}
