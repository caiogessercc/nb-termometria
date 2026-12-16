import { DEFAULT_LOCALE } from "./locales.ts";
import type { Locale } from "./locales.ts";
import { de } from "./scripts/de.ts";
import { en } from "./scripts/en.ts";
import { ptBR } from "./scripts/pt-BR.ts";

export interface ValidationMessages {
    nameRequired: string;
    nameInvalid: string;
    emailRequired: string;
    emailInvalid: string;
    phoneRequired: string;
    phoneCountry: string;
    phoneInvalid: string;
    notesTooLong: string;
    subjectInvalid: string;
    messageRequired: string;
    messageTooShort: string;
    messageTooLong: string;
}

export interface ScriptMessages {
    validation: ValidationMessages;
    dialog: {
        newTabHint: string;
        close: string;
        officialContact: string;
        officialNotice: string;
        salesLabel: string;
    };
    demo: {
        label: string;
        title: string;
    };
    contact: {
        validatedTitle: string;
        validatedSummary: string;
    };
}

const MESSAGES: Record<Locale, ScriptMessages> = { "pt-BR": ptBR, en, de };

export function getScriptMessages(locale: Locale): ScriptMessages {
    return MESSAGES[locale];
}

export const DEFAULT_VALIDATION: ValidationMessages = getScriptMessages(DEFAULT_LOCALE).validation;

export function fillTemplate(template: string, values: Record<string, string | number>): string {
    return template.replace(/\{(\w+)\}/g, (placeholder, key: string) => {
        const value = values[key];
        return value === undefined ? placeholder : String(value);
    });
}
