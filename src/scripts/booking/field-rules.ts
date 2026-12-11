import { validatePhone as validateBrazilianPhone } from "../utils/phone.ts";
import { toText } from "../utils/text.ts";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmpty(value: unknown): boolean {
    return toText(value).trim() === "";
}

export function validateName(value: unknown): string {
    if (isEmpty(value)) {
        return "Informe seu nome.";
    }
    const name = toText(value).trim();
    if (name.length < 2 || !/\p{L}/u.test(name)) {
        return "Digite seu nome com pelo menos 2 letras.";
    }
    return "";
}

export function validateEmail(value: unknown): string {
    if (isEmpty(value)) {
        return "Informe seu e-mail.";
    }
    if (!EMAIL_PATTERN.test(toText(value).trim())) {
        return "Digite um e-mail válido, como nome@exemplo.com.";
    }
    return "";
}

/**
 * Telefone obrigatório, com ou sem +55: (99) 99999-9999 ou
 * +55 (99) 99999-9999. As regras ficam em utils/phone.ts.
 * @param value valor do campo
 */
export function validatePhone(value: unknown): string {
    return validateBrazilianPhone(value, { required: true });
}

/**
 * @param value valor do campo
 * @param maxLength tamanho máximo, em caracteres
 */
export function validateNotes(value: unknown, maxLength: number): string {
    if (toText(value).trim().length > maxLength) {
        return `As observações podem ter até ${maxLength} caracteres.`;
    }
    return "";
}
