import { describe, expect, it } from "vitest";
import type { Locale } from "../src/i18n/locales.ts";
import { fillTemplate, getScriptMessages } from "../src/i18n/script-messages.ts";
import { BookingValidator } from "../src/scripts/booking/booking-validator.ts";
import { formatDateLong } from "../src/scripts/booking/date-utils.ts";
import { Schedule } from "../src/scripts/booking/schedule.ts";
import {
    BOOKING_RULES,
    BUSINESS_HOURS,
    SERVICE_TYPES,
    STANDARD_SERVICE_TYPES,
    localizeServiceTypes,
} from "../src/scripts/config/booking.ts";

const NOW = new Date(2026, 11, 16, 10, 0);

function createValidator(locale: Locale): BookingValidator {
    return new BookingValidator({
        schedule: new Schedule({
            businessHours: BUSINESS_HOURS,
            minLeadDays: BOOKING_RULES.minLeadDays,
            maxDaysAhead: BOOKING_RULES.maxDaysAhead,
        }),
        serviceTypes: SERVICE_TYPES,
        notesMaxLength: BOOKING_RULES.notesMaxLength,
        messages: getScriptMessages(locale),
    });
}

describe("validação do agendamento em outros idiomas", () => {
    const portuguese = getScriptMessages("pt-BR");

    it.each(["en", "de"] as const)("usa as mensagens de data em %s", (locale) => {
        const { booking } = getScriptMessages(locale);
        const validator = createValidator(locale);

        expect(validator.validateField("date", "", NOW)).toBe(booking.validation.dateRequired);
        expect(validator.validateField("date", "2026-02-31", NOW)).toBe(
            booking.validation.dateInvalid,
        );
        expect(validator.validateField("date", "2026-12-16", NOW)).toBe(
            booking.validation.dateTooSoon,
        );
        expect(validator.validateField("date", "2026-12-19", NOW)).toBe(
            booking.validation.dateClosedDay,
        );
        expect(validator.validateField("date", "2027-03-01", NOW)).toBe(
            fillTemplate(booking.validation.dateTooFar, { days: BOOKING_RULES.maxDaysAhead }),
        );
        expect(validator.validateField("date", "2026-12-16", NOW)).not.toBe(
            portuguese.booking.validation.dateTooSoon,
        );
    });

    it.each(["en", "de"] as const)("usa as mensagens de campos em %s", (locale) => {
        const { booking, validation } = getScriptMessages(locale);
        const validator = createValidator(locale);

        expect(validator.validateField("name", "", NOW)).toBe(validation.nameRequired);
        expect(validator.validateField("serviceId", "outro", NOW)).toBe(
            booking.validation.serviceId,
        );
        expect(validator.validateField("time", "", NOW)).toBe(booking.validation.timeRequired);
        expect(validator.validateField("date", "2026-12-18", NOW)).toBe("");
    });
});

describe("datas por extenso", () => {
    it("mantém o português como padrão", () => {
        expect(formatDateLong("2026-12-01")).toBe("terça-feira, 1 de dezembro de 2026");
    });

    it("formata em inglês e em alemão", () => {
        expect(formatDateLong("2026-12-01", "en-US")).toBe("Tuesday, December 1, 2026");
        expect(formatDateLong("2026-12-01", "de-DE")).toBe("Dienstag, 1. Dezember 2026");
    });

    it("devolve o texto original quando a data não existe", () => {
        expect(formatDateLong("sem-data", "en-US")).toBe("sem-data");
    });
});

describe("rótulos dos serviços", () => {
    it("troca os rótulos pelo idioma", () => {
        const texts = getScriptMessages("en").booking.serviceTypes;
        const labels = localizeServiceTypes(SERVICE_TYPES, texts).map(({ label }) => label);

        expect(labels).toEqual([
            "Temperature monitoring installation",
            "Technical support",
            "Technical visit",
        ]);
    });

    it("mantém o rótulo original sem tradução e preserva as demais regras", () => {
        const localized = localizeServiceTypes(STANDARD_SERVICE_TYPES, {});

        expect(localized.map(({ label }) => label)).toEqual(
            STANDARD_SERVICE_TYPES.map(({ label }) => label),
        );
        expect(localized).toHaveLength(2);
        expect(localized.every(({ onlyInContext }) => onlyInContext !== true)).toBe(true);
    });
});
