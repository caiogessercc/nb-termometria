import { DEFAULT_SCRIPT_MESSAGES, fillTemplate } from "../../i18n/script-messages.ts";
import type { BookingMessages, ScriptMessages } from "../../i18n/script-messages.ts";
import {
    isEmpty,
    validateEmail,
    validateName,
    validateNotes,
    validatePhone,
} from "../utils/field-rules.ts";
import { parseDateKey } from "./date-utils.ts";
import type { Schedule } from "./schedule.ts";

const BOOKING_FIELDS = ["name", "email", "phone", "serviceId", "date", "time", "notes"] as const;

export type BookingField = (typeof BOOKING_FIELDS)[number];
export type BookingErrors = Partial<Record<BookingField, string>>;

type Rule = (value: unknown, now: Date) => string;

export interface BookingValidatorOptions {
    readonly schedule: Schedule;
    readonly serviceTypes: readonly { readonly id: string }[];
    readonly notesMaxLength: number;
    readonly messages?: Pick<ScriptMessages, "validation" | "booking">;
}

function validateDate(
    value: unknown,
    schedule: Schedule,
    now: Date,
    messages: BookingMessages["validation"],
): string {
    if (isEmpty(value)) {
        return messages.dateRequired;
    }
    const date = typeof value === "string" ? parseDateKey(value) : null;
    if (!date) {
        return messages.dateInvalid;
    }
    switch (schedule.getDateProblem(date, now)) {
        case "too-soon":
            return messages.dateTooSoon;
        case "too-far":
            return fillTemplate(messages.dateTooFar, { days: schedule.maxDaysAhead });
        case "closed-day":
            return messages.dateClosedDay;
        case null:
            return "";
    }
}

function isBookingField(field: string): field is BookingField {
    return (BOOKING_FIELDS as readonly string[]).includes(field);
}

export class BookingValidator {
    readonly #rules: Readonly<Record<BookingField, Rule>>;

    constructor({
        schedule,
        serviceTypes,
        notesMaxLength,
        messages = DEFAULT_SCRIPT_MESSAGES,
    }: BookingValidatorOptions) {
        const { validation, booking } = messages;
        const serviceIds = serviceTypes.map(({ id }) => id);
        this.#rules = {
            name: (value) => validateName(value, validation),
            email: (value) => validateEmail(value, validation),
            phone: (value) => validatePhone(value, validation),
            serviceId: (value) =>
                typeof value === "string" && serviceIds.includes(value)
                    ? ""
                    : booking.validation.serviceId,
            date: (value, now) => validateDate(value, schedule, now, booking.validation),
            time: (value) => (isEmpty(value) ? booking.validation.timeRequired : ""),
            notes: (value) => validateNotes(value, notesMaxLength, validation),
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
