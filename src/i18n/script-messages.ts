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

export type OptionTexts = Readonly<Record<string, { label: string; hint?: string }>>;

export interface ContactProfileMessages {
    filled: string;
    cleared: string;
}

export interface QuoteMessages {
    formatLocale: string;
    steps: { pedido: string; unidade: string; contato: string; revisao: string };
    options: {
        requestTypes: OptionTexts;
        unitTypes: OptionTexts;
        capacityUnits: OptionTexts;
        contactMethods: OptionTexts;
    };
    validation: {
        requestType: string;
        requestTypeOther: string;
        productSlugs: string;
        unitType: string;
        unitTypeOther: string;
        unitCountRequired: string;
        unitCountInteger: string;
        unitCountRange: string;
        capacityFormat: string;
        capacityRange: string;
        capacityUnit: string;
        cityRequired: string;
        cityInvalid: string;
        state: string;
        contactMethod: string;
        tooLong: string;
    };
    summary: {
        requestType: string;
        products: string;
        noneSelected: string;
        unitType: string;
        quantity: string;
        capacity: string;
        location: string;
        notInformed: string;
        name: string;
        company: string;
        phone: string;
        email: string;
        preferredContact: string;
        notes: string;
    };
    form: {
        back: string;
        next: string;
        backToReview: string;
        submit: string;
        edit: string;
        editAria: string;
        fixOne: string;
        fixMany: string;
        createFailed: string;
        saveFailed: string;
    };
    list: {
        empty: string;
        protocol: string;
        products: string;
        createdAt: string;
        schedule: string;
        scheduleAria: string;
        remove: string;
        removeAria: string;
        pagerLabel: string;
        previous: string;
        next: string;
        page: string;
    };
    created: {
        title: string;
        summary: string;
        what: string;
    };
}

export interface BookingMessages {
    formatLocale: string;
    serviceFallback: string;
    serviceTypes: OptionTexts;
    validation: {
        serviceId: string;
        serviceOnlyInContext: string;
        dateRequired: string;
        dateInvalid: string;
        dateTooSoon: string;
        dateClosedDay: string;
        dateTooFar: string;
        timeRequired: string;
        slotTaken: string;
        saveFailed: string;
    };
    form: {
        select: string;
        chooseDate: string;
        chooseServiceAndDate: string;
        noSlots: string;
        slot: string;
        hiddenFieldError: string;
        contextTitle: string;
        contextLabel: string;
        contextLocation: string;
        missingQuote: string;
    };
    list: {
        empty: string;
        quoteReference: string;
        quoteMissing: string;
        timeRange: string;
        cancel: string;
        cancelAria: string;
    };
    created: {
        title: string;
        summary: string;
    };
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
    contactProfile: ContactProfileMessages;
    quote: QuoteMessages;
    booking: BookingMessages;
}

const MESSAGES: Record<Locale, ScriptMessages> = { "pt-BR": ptBR, en, de };

export function getScriptMessages(locale: Locale): ScriptMessages {
    return MESSAGES[locale];
}

export const DEFAULT_SCRIPT_MESSAGES: ScriptMessages = getScriptMessages(DEFAULT_LOCALE);
export const DEFAULT_VALIDATION: ValidationMessages = DEFAULT_SCRIPT_MESSAGES.validation;
export const DEFAULT_CONTACT_PROFILE: ContactProfileMessages =
    DEFAULT_SCRIPT_MESSAGES.contactProfile;
export const DEFAULT_QUOTE: QuoteMessages = DEFAULT_SCRIPT_MESSAGES.quote;
export const DEFAULT_BOOKING: BookingMessages = DEFAULT_SCRIPT_MESSAGES.booking;

export function fillTemplate(template: string, values: Record<string, string | number>): string {
    return template.replace(/\{(\w+)\}/g, (placeholder, key: string) => {
        const value = values[key];
        return value === undefined ? placeholder : String(value);
    });
}
