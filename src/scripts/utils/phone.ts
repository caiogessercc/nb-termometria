import { DEFAULT_VALIDATION } from "../../i18n/script-messages.ts";
import type { ValidationMessages } from "../../i18n/script-messages.ts";
import { toText } from "./text.ts";

export const COUNTRY_CODE = "55";

const COUNTRY_CODE_LENGTH = 2;
const DDD_LENGTH = 2;
const MOBILE_SUBSCRIBER_LENGTH = 9;
const LANDLINE_SUBSCRIBER_LENGTH = 8;
const NATIONAL_MAX_DIGITS = DDD_LENGTH + MOBILE_SUBSCRIBER_LENGTH;

export interface ParsedPhone {
    international: boolean;
    countryCode: string;
    national: string;
}

interface PhoneValidationOptions {
    required?: boolean;
    messages?: ValidationMessages;
}

export function extractDigits(value: unknown): string {
    return toText(value).replace(/\D/g, "");
}

function isInternational(raw: string, digits: string): boolean {
    if (raw.trimStart().startsWith("+")) {
        return true;
    }
    return digits.length > NATIONAL_MAX_DIGITS && digits.startsWith(COUNTRY_CODE);
}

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

export function formatPhone(value: unknown): string {
    const { international, countryCode, national } = parsePhone(value);
    const nationalText = formatNational(national);
    if (!international) {
        return nationalText;
    }
    const prefix = `+${countryCode}`;
    return nationalText ? `${prefix} ${nationalText}` : prefix;
}

export function validatePhone(
    value: unknown,
    { required = false, messages = DEFAULT_VALIDATION }: PhoneValidationOptions = {},
): string {
    if (extractDigits(value).length === 0) {
        return required ? messages.phoneRequired : "";
    }
    const { international, countryCode, national } = parsePhone(value);
    if (international && countryCode !== COUNTRY_CODE) {
        return messages.phoneCountry;
    }
    const ddd = national.slice(0, DDD_LENGTH);
    const subscriber = national.slice(DDD_LENGTH);
    const validDdd = /^[1-9][1-9]$/.test(ddd);
    const mobile = subscriber.length === MOBILE_SUBSCRIBER_LENGTH && subscriber.startsWith("9");
    const landline = subscriber.length === LANDLINE_SUBSCRIBER_LENGTH && /^[2-5]/.test(subscriber);
    return validDdd && (mobile || landline) ? "" : messages.phoneInvalid;
}

export function isValidPhone(value: unknown): boolean {
    return validatePhone(value, { required: true }) === "";
}

export function toE164(value: unknown): string {
    const { international, countryCode, national } = parsePhone(value);
    return `+${international ? countryCode : COUNTRY_CODE}${national}`;
}
