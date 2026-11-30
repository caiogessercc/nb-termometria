import {
    isEmpty,
    validateEmail,
    validateName,
} from "../booking/field-rules.js";
import { validatePhone } from "./phone.js";

/**
 * Regras de validação do formulário de contato. Cada regra recebe o valor
 * e devolve a mensagem de erro, ou "" quando o valor é válido.
 */

export const SUBJECT_VALUES = Object.freeze([
    "duvidas",
    "sugestoes",
    "reclamacoes",
    "outro",
]);
export const MESSAGE_MIN_LENGTH = 10;
export const MESSAGE_MAX_LENGTH = 1000;

/**
 * Telefone opcional, com ou sem +55.
 * @param {unknown} value
 */
export function validateOptionalPhone(value) {
    return validatePhone(value, { required: false });
}

/**
 * @param {unknown} value
 * @param {ReadonlyArray<string>} [allowed]
 */
export function validateSubject(value, allowed = SUBJECT_VALUES) {
    return allowed.includes(value) ? "" : "Escolha um assunto.";
}

/**
 * @param {unknown} value
 * @param {{ minLength?: number, maxLength?: number }} [limits]
 */
export function validateMessage(
    value,
    { minLength = MESSAGE_MIN_LENGTH, maxLength = MESSAGE_MAX_LENGTH } = {},
) {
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

const CONTACT_RULES = Object.freeze({
    nome: validateName,
    email: validateEmail,
    telefone: validateOptionalPhone,
    assunto: validateSubject,
    mensagem: validateMessage,
});

/** Nomes dos campos do formulário de contato, na ordem da página. */
export const CONTACT_FIELDS = Object.freeze(Object.keys(CONTACT_RULES));

/**
 * @param {string} field
 * @param {unknown} value
 * @returns {string} Mensagem de erro, ou "" se o valor for válido.
 */
export function validateContactField(field, value) {
    return Object.hasOwn(CONTACT_RULES, field)
        ? CONTACT_RULES[field](value)
        : "";
}

/**
 * @param {Record<string, unknown>} values
 * @returns {Record<string, string>} Só os campos com erro.
 */
export function validateContactForm(values) {
    const errors = {};
    for (const field of CONTACT_FIELDS) {
        const message = validateContactField(field, values[field]);
        if (message) {
            errors[field] = message;
        }
    }
    return errors;
}
