import { expect, test } from "vitest";
import { BookingError } from "../src/scripts/booking/booking-error.ts";
import { BookingRepository } from "../src/scripts/booking/booking-repository.ts";
import { BookingService } from "../src/scripts/booking/booking-service.ts";
import { BookingValidator } from "../src/scripts/booking/booking-validator.ts";
import { Schedule } from "../src/scripts/booking/schedule.ts";
import {
    BOOKING_RULES,
    BUSINESS_HOURS,
    SERVICE_TYPES,
    VISIT_SERVICE_ID,
} from "../src/scripts/config/booking.ts";

/** Segunda-feira, 30/11/2026. */
const NOW = new Date(2026, 10, 30, 10, 0);

const VALID = {
    name: "Maria Silva",
    email: "maria@exemplo.com",
    phone: "(66) 98467-5119",
    serviceId: "instalacao",
    date: "2026-12-01",
    time: "07:00",
    notes: "",
};

function createService(): BookingService {
    const schedule = new Schedule({
        businessHours: BUSINESS_HOURS,
        minLeadDays: BOOKING_RULES.minLeadDays,
        maxDaysAhead: BOOKING_RULES.maxDaysAhead,
    });
    const validator = new BookingValidator({
        schedule,
        serviceTypes: SERVICE_TYPES,
        notesMaxLength: BOOKING_RULES.notesMaxLength,
    });
    return new BookingService({
        schedule,
        repository: new BookingRepository(null, BOOKING_RULES.storageKey),
        validator,
        serviceTypes: SERVICE_TYPES,
    });
}

function captureBookingError(fn: () => unknown): BookingError | undefined {
    try {
        fn();
    } catch (error) {
        if (error instanceof BookingError) {
            return error;
        }
        throw error;
    }
    return undefined;
}

test("agenda a visita técnica de 2 horas a partir de um orçamento", () => {
    const service = createService();
    const booking = service.book(
        { ...VALID, serviceId: VISIT_SERVICE_ID, quoteId: "orcamento-1" },
        NOW,
    );

    expect(booking.quoteId).toBe("orcamento-1");
    expect(`${booking.start}-${booking.end}`).toBe("07:00-09:00");
    expect(service.list()[0]?.quoteId).toBe("orcamento-1");
});

test("recusa a visita técnica sem orçamento", () => {
    const service = createService();
    const error = captureBookingError(() =>
        service.book({ ...VALID, serviceId: VISIT_SERVICE_ID }, NOW),
    );

    expect(typeof error?.errors.serviceId).toBe("string");
    expect(service.list()).toHaveLength(0);
});

test("trata um quoteId só com espaços como ausente", () => {
    const service = createService();
    const error = captureBookingError(() =>
        service.book({ ...VALID, serviceId: VISIT_SERVICE_ID, quoteId: "   " }, NOW),
    );

    expect(error?.errors).toHaveProperty("serviceId");
});

test("serviços comuns não precisam de orçamento", () => {
    const booking = createService().book(VALID, NOW);

    expect(booking.quoteId).toBe("");
});
