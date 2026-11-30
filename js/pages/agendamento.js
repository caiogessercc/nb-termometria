import { onReady } from "../utils/dom.js";
import {
    BOOKING_RULES,
    BUSINESS_HOURS,
    SERVICE_TYPES,
} from "../config/booking.js";
import { openOfficialSiteDialog } from "../components/official-site-dialog.js";
import { BookingForm } from "../booking/booking-form.js";
import { BookingList } from "../booking/booking-list.js";
import { BookingRepository } from "../booking/booking-repository.js";
import { BookingService } from "../booking/booking-service.js";
import { BookingValidator } from "../booking/booking-validator.js";
import { formatDateLong } from "../booking/date-utils.js";
import { Schedule } from "../booking/schedule.js";

function getLocalStorage() {
    try {
        return window.localStorage;
    } catch {
        return null;
    }
}

/** Avisa que o agendamento foi registrado e convida a falar com a empresa. */
function showConfirmation(booking, service) {
    const label = service.getServiceType(booking.serviceId)?.label ?? "Serviço";
    openOfficialSiteDialog({
        title: "Agendamento registrado",
        summary:
            `${label}: ${formatDateLong(booking.date)}, das ${booking.start} às ${booking.end}. ` +
            "O agendamento fica salvo apenas neste navegador.",
    });
}

/** Cria os objetos e liga um ao outro. */
function initBooking(formElement, listElement) {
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
    const repository = new BookingRepository(
        getLocalStorage(),
        BOOKING_RULES.storageKey,
    );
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
        onChange: () => form.refreshSlots(),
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
