import { createVisitContext, parseQuoteId } from "../booking/booking-context.ts";
import type { BookingContext } from "../booking/booking-context.ts";
import { BookingForm } from "../booking/booking-form.ts";
import { BookingList } from "../booking/booking-list.ts";
import { BookingRepository } from "../booking/booking-repository.ts";
import { BookingService } from "../booking/booking-service.ts";
import { BookingValidator } from "../booking/booking-validator.ts";
import type { Booking } from "../booking/booking.ts";
import { formatDateLong } from "../booking/date-utils.ts";
import { Schedule } from "../booking/schedule.ts";
import { openOfficialSiteDialog } from "../components/official-site-dialog.ts";
import {
    BOOKING_RULES,
    BUSINESS_HOURS,
    SERVICE_TYPES,
    STANDARD_SERVICE_TYPES,
} from "../config/booking.ts";
import { CONTACT_PROFILE_KEY } from "../config/contact-profile.ts";
import { QUOTE_RULES } from "../config/quote.ts";
import { ContactPrefill } from "../contact/contact-prefill.ts";
import { ContactProfileStore } from "../contact/contact-profile.ts";
import type { Quote } from "../quote/quote.ts";
import { LocalQuoteRepository } from "../quote/quote-repository.ts";
import { createCatalog, describeRequest, describeUnits } from "../quote/quote-summary.ts";
import { createElement, onReady } from "../utils/dom.ts";
import { getLocalStorage } from "../utils/storage.ts";

const CONTEXT_TITLE = "Agendar visita técnica";
const MISSING_QUOTE_MESSAGE =
    "Não encontramos esse orçamento neste navegador. Você pode fazer um agendamento comum abaixo.";

function showConfirmation(booking: Booking, service: BookingService): void {
    const label = service.getServiceType(booking.serviceId)?.label ?? "Serviço";
    openOfficialSiteDialog({
        title: "Agendamento registrado",
        summary:
            `${label}: ${formatDateLong(booking.date)}, das ${booking.start} às ${booking.end}. ` +
            "O agendamento fica salvo apenas neste navegador.",
    });
}

function showMissingQuote(): void {
    const notice = document.querySelector<HTMLElement>('[data-js="booking-notice"]');
    if (notice) {
        notice.textContent = MISSING_QUOTE_MESSAGE;
        notice.hidden = false;
    }
}

/** Troca o título do formulário e mostra o resumo do orçamento de origem. */
function showQuoteContext(quote: Quote): void {
    const title = document.querySelector<HTMLElement>('[data-js="booking-title"]');
    if (title) {
        title.textContent = CONTEXT_TITLE;
    }
    const container = document.querySelector<HTMLElement>('[data-js="booking-context"]');
    if (!container) {
        return;
    }
    const catalog = createCatalog({});
    container.replaceChildren(
        createElement("p", { className: "booking-context__label", text: "Referente ao orçamento" }),
        createElement("h3", { className: "booking-context__title", text: quote.protocol }),
        createElement("p", {
            className: "booking-context__line",
            text: describeRequest(quote, catalog),
        }),
        createElement("p", {
            className: "booking-context__line",
            text: `${describeUnits(quote, catalog)} em ${quote.city}/${quote.state}`,
        }),
    );
    container.hidden = false;
}

function initBooking(
    formElement: Element,
    listElement: Element,
    context: BookingContext | undefined,
    protocols: ReadonlyMap<string, string>,
): void {
    const storage = getLocalStorage();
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
    const repository = new BookingRepository(storage, BOOKING_RULES.storageKey);
    const service = new BookingService({
        schedule,
        repository,
        validator,
        serviceTypes: SERVICE_TYPES,
    });
    const profileStore = new ContactProfileStore(storage, CONTACT_PROFILE_KEY);
    const prefill = context ? null : new ContactPrefill(formElement, profileStore);

    const form = new BookingForm(formElement, {
        service,
        validator,
        serviceTypes: context ? SERVICE_TYPES : STANDARD_SERVICE_TYPES,
        dateLimits: schedule.getDateLimits(),
        ...(context ? { context } : {}),
        onBooked: (booking, { rememberContact }) => {
            if (rememberContact) {
                profileStore.save({
                    name: booking.name,
                    email: booking.email,
                    phone: booking.phone,
                });
            }
            prefill?.refresh();
            list.render();
            showConfirmation(booking, service);
        },
    });
    const list = new BookingList(listElement, {
        service,
        quoteProtocol: (quoteId) => protocols.get(quoteId) ?? null,
        onChange: () => {
            form.refreshSlots();
        },
    });

    prefill?.init();
    form.init();
    list.init();
}

async function start(formElement: Element, listElement: Element): Promise<void> {
    const quotes = await new LocalQuoteRepository(
        getLocalStorage(),
        QUOTE_RULES.storageKey,
    ).findAll();
    const protocols = new Map(quotes.map((quote) => [quote.id, quote.protocol]));

    const quoteId = parseQuoteId(window.location.search);
    const quote = quoteId === null ? undefined : quotes.find(({ id }) => id === quoteId);
    if (quoteId !== null && quote === undefined) {
        showMissingQuote();
    }
    if (quote !== undefined) {
        showQuoteContext(quote);
    }
    initBooking(formElement, listElement, quote ? createVisitContext(quote) : undefined, protocols);
}

onReady(() => {
    const formElement = document.querySelector('[data-js="booking-form"]');
    const listElement = document.querySelector('[data-js="booking-list"]');
    if (formElement && listElement) {
        void start(formElement, listElement);
    }
});
