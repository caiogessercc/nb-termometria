import { validatePhone as validateBrazilianPhone } from "../utils/phone.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** @param {unknown} value */
export function isEmpty(value) {
    return String(value ?? "").trim() === "";
}

/** @param {unknown} value */
export function onlyDigits(value) {
    return String(value ?? "").replace(/\D/g, "");
}

/** @param {unknown} value */
export function validateName(value) {
    if (isEmpty(value)) {
        return "Informe seu nome.";
    }
    const name = String(value).trim();
    if (name.length < 2 || !/\p{L}/u.test(name)) {
        return "Digite seu nome com pelo menos 2 letras.";
    }
    return "";
}

/** @param {unknown} value */
export function validateEmail(value) {
    if (isEmpty(value)) {
        return "Informe seu e-mail.";
    }
    if (!EMAIL_PATTERN.test(String(value).trim())) {
        return "Digite um e-mail válido, como nome@exemplo.com.";
    }
    return "";
}

/**
 * Telefone obrigatório, com ou sem +55: (99) 99999-9999 ou
 * +55 (99) 99999-9999. As regras ficam em utils/phone.js.
 * @param {unknown} value
 */
export function validatePhone(value) {
    return validateBrazilianPhone(value, { required: true });
}

/**
 * @param {unknown} value
 * @param {number} maxLength
 */
export function validateNotes(value, maxLength) {
    if (String(value ?? "").trim().length > maxLength) {
        return `As observações podem ter até ${maxLength} caracteres.`;
    }
    return "";
}
