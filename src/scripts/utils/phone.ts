import { toText } from "./text.ts";

export const COUNTRY_CODE = "55";

const COUNTRY_CODE_LENGTH = 2;
const DDD_LENGTH = 2;
const MOBILE_SUBSCRIBER_LENGTH = 9;
const LANDLINE_SUBSCRIBER_LENGTH = 8;
const NATIONAL_MAX_DIGITS = DDD_LENGTH + MOBILE_SUBSCRIBER_LENGTH;

export const PHONE_REQUIRED_MESSAGE = "Informe o telefone com DDD.";
export const PHONE_COUNTRY_MESSAGE = "Use o código +55 ou digite apenas o DDD e o número.";
export const PHONE_INVALID_MESSAGE =
    "Informe um telefone válido, como (99) 99999-9999 ou +55 (99) 99999-9999.";

export interface ParsedPhone {
    international: boolean;
    countryCode: string;
    national: string;
}

interface PhoneValidationOptions {
    required?: boolean;
}

/**
 * @param value qualquer valor; é convertido para texto
 */
export function extractDigits(value: unknown): string {
    return toText(value).replace(/\D/g, "");
}

/**
 * Decide se o valor está no modo internacional. Com "+" é sempre
 * internacional. Sem "+", mais de 11 dígitos começando por 55 só podem
 * ser um número com código do país.
 * @param raw texto original
 * @param digits somente os dígitos do texto original
 */
function isInternational(raw: string, digits: string): boolean {
    if (raw.trimStart().startsWith("+")) {
        return true;
    }
    return digits.length > NATIONAL_MAX_DIGITS && digits.startsWith(COUNTRY_CODE);
}

/**
 * @param value telefone em qualquer formato
 */
export function parsePhone(value: unknown): ParsedPhone {
    const raw = toText(value);
    const digits = extractDigits(raw);
    const international = isInternational(raw, digits);
    if (!international) {
        return {
            international,
            countryCode: "",
            national: digits.slice(0, NATIONAL_MAX_DIGITS),
        };
    }
    return {
        international,
        countryCode: digits.slice(0, COUNTRY_CODE_LENGTH),
        national: digits.slice(COUNTRY_CODE_LENGTH, COUNTRY_CODE_LENGTH + NATIONAL_MAX_DIGITS),
    };
}

/**
 * Celular (começa com 9) usa 5-4; fixo usa 4-4.
 * @param national somente dígitos
 */
function formatNational(national: string): string {
    if (national.length === 0) {
        return "";
    }
    const ddd = national.slice(0, DDD_LENGTH);
    const rest = national.slice(DDD_LENGTH);
    if (rest.length === 0) {
        return `(${ddd}`;
    }
    const isMobile = rest.startsWith("9");
    const subscriber = rest.slice(
        0,
        isMobile ? MOBILE_SUBSCRIBER_LENGTH : LANDLINE_SUBSCRIBER_LENGTH,
    );
    const split = isMobile ? 5 : 4;
    const head = subscriber.slice(0, split);
    const tail = subscriber.slice(split);
    return tail ? `(${ddd}) ${head}-${tail}` : `(${ddd}) ${head}`;
}

/**
 * Formata para "+55 (99) 99999-9999" (com "+") ou "(99) 99999-9999" (sem).
 * @param value telefone em qualquer formato
 */
export function formatPhone(value: unknown): string {
    const { international, countryCode, national } = parsePhone(value);
    const nationalText = formatNational(national);
    if (!international) {
        return nationalText;
    }
    const prefix = `+${countryCode}`;
    return nationalText ? `${prefix} ${nationalText}` : prefix;
}

/**
 * Valida o telefone. Retorna a mensagem de erro ou "" quando válido.
 * @param value telefone em qualquer formato
 * @param options required: exige o preenchimento
 */
export function validatePhone(
    value: unknown,
    { required = false }: PhoneValidationOptions = {},
): string {
    if (extractDigits(value).length === 0) {
        return required ? PHONE_REQUIRED_MESSAGE : "";
    }
    const { international, countryCode, national } = parsePhone(value);
    if (international && countryCode !== COUNTRY_CODE) {
        return PHONE_COUNTRY_MESSAGE;
    }
    const ddd = national.slice(0, DDD_LENGTH);
    const subscriber = national.slice(DDD_LENGTH);
    const validDdd = /^[1-9][1-9]$/.test(ddd);
    const mobile = subscriber.length === MOBILE_SUBSCRIBER_LENGTH && subscriber.startsWith("9");
    const landline = subscriber.length === LANDLINE_SUBSCRIBER_LENGTH && /^[2-5]/.test(subscriber);
    return validDdd && (mobile || landline) ? "" : PHONE_INVALID_MESSAGE;
}

/**
 * @param value telefone em qualquer formato
 * @returns true se for um telefone preenchido e válido
 */
export function isValidPhone(value: unknown): boolean {
    return validatePhone(value, { required: true }) === "";
}

/**
 * Converte para o formato E.164 (+5566984675119), útil para armazenar.
 * @param value telefone em qualquer formato
 */
export function toE164(value: unknown): string {
    const { international, countryCode, national } = parsePhone(value);
    return `+${international ? countryCode : COUNTRY_CODE}${national}`;
}
