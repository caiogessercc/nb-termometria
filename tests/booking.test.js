import { test } from "node:test";
import assert from "node:assert/strict";
import {
    BOOKING_RULES,
    BUSINESS_HOURS,
    SERVICE_TYPES,
} from "../js/config/booking.js";
import { BookingError } from "../js/booking/booking-error.js";
import { BookingRepository } from "../js/booking/booking-repository.js";
import { BookingService } from "../js/booking/booking-service.js";
import { BookingValidator } from "../js/booking/booking-validator.js";
import { parseDateKey, toDateKey } from "../js/booking/date-utils.js";
import { Schedule } from "../js/booking/schedule.js";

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

test("parseDateKey rejeita datas que não existem", () => {
    assert.equal(parseDateKey("2026-02-31"), null);
    assert.equal(toDateKey(parseDateKey("2026-12-01")), "2026-12-01");
});

test("Schedule não atende hoje nem fim de semana", () => {
    const { schedule } = createService();
    assert.equal(
        schedule.getDateProblem(new Date(2026, 10, 30), NOW),
        "too-soon",
    );
    assert.equal(
        schedule.getDateProblem(new Date(2026, 11, 5), NOW),
        "closed-day",
    );
    assert.equal(schedule.getDateProblem(new Date(2026, 11, 1), NOW), null);
});

test("Schedule gera os horários conforme a duração do serviço", () => {
    const { schedule } = createService();
    const date = new Date(2026, 11, 1);
    assert.deepEqual(
        schedule.getSlots(date, 120, NOW).map((slot) => slot.start),
        ["07:00", "09:00", "13:00", "15:00"],
    );
    assert.equal(schedule.getSlots(date, 60, NOW).length, 8);
});

test("BookingService agenda e bloqueia horários que se sobrepõem", () => {
    const { service } = createService();
    const booking = service.book(VALID, NOW);
    assert.equal(booking.start, "07:00");
    assert.equal(booking.end, "09:00");

    const free = service
        .getAvailableSlots("2026-12-01", "assistencia", NOW)
        .map((slot) => slot.start);
    assert.deepEqual(free, [
        "09:00",
        "10:00",
        "13:00",
        "14:00",
        "15:00",
        "16:00",
    ]);

    assert.throws(
        () => service.book(VALID, NOW),
        (error) =>
            error instanceof BookingError &&
            typeof error.errors.time === "string",
    );
});

test("BookingService devolve erro por campo e cancela agendamento", () => {
    const { service } = createService();
    assert.throws(
        () => service.book({ ...VALID, name: "", email: "x" }, NOW),
        (error) =>
            error instanceof BookingError &&
            "name" in error.errors &&
            "email" in error.errors,
    );
    const booking = service.book(VALID, NOW);
    assert.equal(service.cancel(booking.id), true);
    assert.equal(service.list().length, 0);
});
