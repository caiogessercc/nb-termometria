/**
 * Regras de campo do agendamento. Todas recebem o valor e devolvem
 * a mensagem de erro, ou "" quando o valor é válido.
 */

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

/** Telefone obrigatório: 10 ou 11 números (DDD + número). */
export function validatePhone(value) {
    if (isEmpty(value)) {
        return "Informe um telefone com DDD.";
    }
    const digits = onlyDigits(value).length;
    if (digits !== 10 && digits !== 11) {
        return "Digite o telefone com DDD, por exemplo (66) 98467-5119.";
    }
    return "";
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
