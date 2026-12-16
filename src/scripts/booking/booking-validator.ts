import { parseDateKey } from "./date-utils.ts";
import {
    isEmpty,
    validateEmail,
    validateName,
    validateNotes,
    validatePhone,
} from "../utils/field-rules.ts";
import type { DateProblem, Schedule } from "./schedule.ts";

const BOOKING_FIELDS = ["name", "email", "phone", "serviceId", "date", "time", "notes"] as const;

export type BookingField = (typeof BOOKING_FIELDS)[number];
export type BookingErrors = Partial<Record<BookingField, string>>;

type Rule = (value: unknown, now: Date) => string;

export interface BookingValidatorOptions {
    readonly schedule: Schedule;
    readonly serviceTypes: readonly { readonly id: string }[];
    readonly notesMaxLength: number;
}

const DATE_MESSAGES: Readonly<Record<Exclude<DateProblem, "too-far">, string>> = {
    "too-soon": "Escolha uma data a partir de amanhã.",
    "closed-day": "Atendemos apenas de segunda a sexta.",
};

function validateDate(value: unknown, schedule: Schedule, now: Date): string {
    if (isEmpty(value)) {
        return "Escolha uma data.";
    }
    const date = typeof value === "string" ? parseDateKey(value) : null;
    if (!date) {
        return "Data inválida.";
    }
    const problem = schedule.getDateProblem(date, now);
    if (problem === "too-far") {
        return `Agendamos com até ${schedule.maxDaysAhead} dias de antecedência.`;
    }
    return problem ? DATE_MESSAGES[problem] : "";
}

function isBookingField(field: string): field is BookingField {
    return (BOOKING_FIELDS as readonly string[]).includes(field);
}

export class BookingValidator {
    readonly #rules: Readonly<Record<BookingField, Rule>>;

    constructor({ schedule, serviceTypes, notesMaxLength }: BookingValidatorOptions) {
        const serviceIds = serviceTypes.map(({ id }) => id);
        this.#rules = {
            name: (value) => validateName(value),
            email: (value) => validateEmail(value),
            phone: (value) => validatePhone(value),
            serviceId: (value) =>
                typeof value === "string" && serviceIds.includes(value)
                    ? ""
                    : "Escolha o tipo de serviço.",
            date: (value, now) => validateDate(value, schedule, now),
            time: (value) => (isEmpty(value) ? "Escolha um horário." : ""),
            notes: (value) => validateNotes(value, notesMaxLength),
        };
    }

    get fields(): readonly BookingField[] {
        return BOOKING_FIELDS;
    }

    validateField(field: string, value: unknown, now = new Date()): string {
        return isBookingField(field) ? this.#rules[field](value, now) : "";
    }

    validate(data: Partial<Record<BookingField, unknown>>, now = new Date()): BookingErrors {
        const errors: BookingErrors = {};
        for (const field of this.fields) {
            const message = this.validateField(field, data[field], now);
            if (message) {
                errors[field] = message;
            }
        }
        return errors;
    }
}
