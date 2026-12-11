import { expect, test } from "vitest";
import { BookingError } from "../src/scripts/booking/booking-error.ts";
import { BookingRepository } from "../src/scripts/booking/booking-repository.ts";
import { BookingService } from "../src/scripts/booking/booking-service.ts";
import { BookingValidator } from "../src/scripts/booking/booking-validator.ts";
import { parseDateKey, toDateKey } from "../src/scripts/booking/date-utils.ts";
import { Schedule } from "../src/scripts/booking/schedule.ts";
import { BOOKING_RULES, BUSINESS_HOURS, SERVICE_TYPES } from "../src/scripts/config/booking.ts";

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

function createService() {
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
    const repository = new BookingRepository(null, BOOKING_RULES.storageKey);
    const service = new BookingService({
        schedule,
        repository,
        validator,
        serviceTypes: SERVICE_TYPES,
    });
    return { schedule, service };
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

test("parseDateKey rejeita datas que não existem", () => {
    expect(parseDateKey("2026-02-31")).toBe(null);
    expect(toDateKey(parseDateKey("2026-12-01") ?? new Date(Number.NaN))).toBe("2026-12-01");
});

test("Schedule não atende hoje nem fim de semana", () => {
    const { schedule } = createService();
    expect(schedule.getDateProblem(new Date(2026, 10, 30), NOW)).toBe("too-soon");
    expect(schedule.getDateProblem(new Date(2026, 11, 5), NOW)).toBe("closed-day");
    expect(schedule.getDateProblem(new Date(2026, 11, 1), NOW)).toBe(null);
});

test("Schedule gera os horários conforme a duração do serviço", () => {
    const { schedule } = createService();
    const date = new Date(2026, 11, 1);
    expect(schedule.getSlots(date, 120, NOW).map((slot) => slot.start)).toStrictEqual([
        "07:00",
        "09:00",
        "13:00",
        "15:00",
    ]);
    expect(schedule.getSlots(date, 60, NOW)).toHaveLength(8);
});

test("BookingService agenda e bloqueia horários que se sobrepõem", () => {
    const { service } = createService();
    const booking = service.book(VALID, NOW);
    expect(booking.start).toBe("07:00");
    expect(booking.end).toBe("09:00");

    const free = service
        .getAvailableSlots("2026-12-01", "assistencia", NOW)
        .map((slot) => slot.start);
    expect(free).toStrictEqual(["09:00", "10:00", "13:00", "14:00", "15:00", "16:00"]);

    const conflictError = captureBookingError(() => service.book(VALID, NOW));
    expect(conflictError).toBeInstanceOf(BookingError);
    expect(typeof conflictError?.errors.time).toBe("string");
});

test("BookingService devolve erro por campo e cancela agendamento", () => {
    const { service } = createService();
    const validationError = captureBookingError(() =>
        service.book({ ...VALID, name: "", email: "x" }, NOW),
    );
    expect(validationError).toBeInstanceOf(BookingError);
    expect(validationError?.errors).toHaveProperty("name");
    expect(validationError?.errors).toHaveProperty("email");

    const booking = service.book(VALID, NOW);
    expect(service.cancel(booking.id)).toBe(true);
    expect(service.list()).toHaveLength(0);
});
