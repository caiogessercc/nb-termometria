import { BookingForm } from "../booking/booking-form.ts";
import { BookingList } from "../booking/booking-list.ts";
import { BookingRepository } from "../booking/booking-repository.ts";
import { BookingService } from "../booking/booking-service.ts";
import { BookingValidator } from "../booking/booking-validator.ts";
import type { Booking } from "../booking/booking.ts";
import { formatDateLong } from "../booking/date-utils.ts";
import { Schedule } from "../booking/schedule.ts";
import { openOfficialSiteDialog } from "../components/official-site-dialog.ts";
import { BOOKING_RULES, BUSINESS_HOURS, SERVICE_TYPES } from "../config/booking.ts";
import { onReady } from "../utils/dom.ts";

function getLocalStorage(): Storage | null {
    try {
        return window.localStorage;
    } catch {
        return null;
    }
}

function showConfirmation(booking: Booking, service: BookingService): void {
    const label = service.getServiceType(booking.serviceId)?.label ?? "Serviço";
    openOfficialSiteDialog({
        title: "Agendamento registrado",
        summary:
            `${label}: ${formatDateLong(booking.date)}, das ${booking.start} às ${booking.end}. ` +
            "O agendamento fica salvo apenas neste navegador.",
    });
}

function initBooking(formElement: Element, listElement: Element): void {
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
    const repository = new BookingRepository(getLocalStorage(), BOOKING_RULES.storageKey);
    const service = new BookingService({
        schedule,
        repository,
        validator,
        serviceTypes: SERVICE_TYPES,
    });

    const form = new BookingForm(formElement, {
        service,
        validator,
        serviceTypes: SERVICE_TYPES,
        dateLimits: schedule.getDateLimits(),
        onBooked: (booking) => {
            list.render();
            showConfirmation(booking, service);
        },
    });
    const list = new BookingList(listElement, {
        service,
        onChange: () => {
            form.refreshSlots();
        },
    });

    form.init();
    list.init();
}

onReady(() => {
    const formElement = document.querySelector('[data-js="booking-form"]');
    const listElement = document.querySelector('[data-js="booking-list"]');
    if (formElement && listElement) {
        initBooking(formElement, listElement);
    }
});
