import { DEFAULT_VALIDATION } from "../../i18n/script-messages.ts";
import type { ValidationMessages } from "../../i18n/script-messages.ts";
import { fillTemplate } from "../../i18n/script-messages.ts";
import { validatePhone as validateBrazilianPhone } from "./phone.ts";
import { toText } from "./text.ts";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmpty(value: unknown): boolean {
    return toText(value).trim() === "";
}

export function validateName(
    value: unknown,
    messages: ValidationMessages = DEFAULT_VALIDATION,
): string {
    if (isEmpty(value)) {
        return messages.nameRequired;
    }
    const name = toText(value).trim();
    if (name.length < 2 || !/\p{L}/u.test(name)) {
        return messages.nameInvalid;
    }
    return "";
}

export function validateEmail(
    value: unknown,
    messages: ValidationMessages = DEFAULT_VALIDATION,
): string {
    if (isEmpty(value)) {
        return messages.emailRequired;
    }
    if (!EMAIL_PATTERN.test(toText(value).trim())) {
        return messages.emailInvalid;
    }
    return "";
}

export function validatePhone(
    value: unknown,
    messages: ValidationMessages = DEFAULT_VALIDATION,
): string {
    return validateBrazilianPhone(value, { required: true, messages });
}

export function validateNotes(
    value: unknown,
    maxLength: number,
    messages: ValidationMessages = DEFAULT_VALIDATION,
): string {
    if (toText(value).trim().length > maxLength) {
        return fillTemplate(messages.notesTooLong, { max: maxLength });
    }
    return "";
}
