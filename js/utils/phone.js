export const COUNTRY_CODE = "55";

const COUNTRY_CODE_LENGTH = 2;
const DDD_LENGTH = 2;
const MOBILE_SUBSCRIBER_LENGTH = 9;
const LANDLINE_SUBSCRIBER_LENGTH = 8;
const NATIONAL_MAX_DIGITS = DDD_LENGTH + MOBILE_SUBSCRIBER_LENGTH;

export const PHONE_REQUIRED_MESSAGE = "Informe o telefone com DDD.";
export const PHONE_COUNTRY_MESSAGE =
    "Use o código +55 ou digite apenas o DDD e o número.";
export const PHONE_INVALID_MESSAGE =
    "Informe um telefone válido, como (99) 99999-9999 ou +55 (99) 99999-9999.";

/**
 * Mantém apenas os dígitos de um texto.
 * @param {unknown} value
 * @returns {string}
 */
export function extractDigits(value) {
    return String(value ?? "").replace(/\D/g, "");
}

/**
 * Decide se o valor está no modo internacional. Com "+" é sempre
 * internacional. Sem "+", mais de 11 dígitos começando por 55 só podem
 * ser um número com código do país (caso típico do autocomplete).
 * @param {string} raw
 * @param {string} digits
 * @returns {boolean}
 */
function isInternational(raw, digits) {
    if (raw.trimStart().startsWith("+")) {
        return true;
    }
    return (
        digits.length > NATIONAL_MAX_DIGITS && digits.startsWith(COUNTRY_CODE)
    );
}

/**
 * Separa um telefone em código do país e número nacional.
 * @param {unknown} value
 * @returns {{international: boolean, countryCode: string, national: string}}
 */
export function parsePhone(value) {
    const raw = String(value ?? "");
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
        national: digits.slice(
            COUNTRY_CODE_LENGTH,
            COUNTRY_CODE_LENGTH + NATIONAL_MAX_DIGITS,
        ),
    };
}

/**
 * Formata o número nacional de forma progressiva. Não acrescenta
 * caracteres literais "sobrando" no fim, para o Backspace funcionar.
 * Celular (começa com 9) usa 5-4; fixo usa 4-4.
 * @param {string} national somente dígitos
 * @returns {string}
 */
function formatNational(national) {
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
 * @param {unknown} value
 * @returns {string}
 */
export function formatPhone(value) {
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
 * @param {unknown} value
 * @param {{required?: boolean}} [options]
 * @returns {string}
 */
export function validatePhone(value, { required = false } = {}) {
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
    const mobile =
        subscriber.length === MOBILE_SUBSCRIBER_LENGTH &&
        subscriber.startsWith("9");
    const landline =
        subscriber.length === LANDLINE_SUBSCRIBER_LENGTH &&
        /^[2-5]/.test(subscriber);
    return validDdd && (mobile || landline) ? "" : PHONE_INVALID_MESSAGE;
}

/**
 * @param {unknown} value
 * @returns {boolean} true se for um telefone preenchido e válido
 */
export function isValidPhone(value) {
    return validatePhone(value, { required: true }) === "";
}

/**
 * Converte para o formato E.164 (+5566984675119), útil para armazenar.
 * @param {unknown} value
 * @returns {string}
 */
export function toE164(value) {
    const { international, countryCode, national } = parsePhone(value);
    return `+${international ? countryCode : COUNTRY_CODE}${national}`;
}
