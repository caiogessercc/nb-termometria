import type { Locale } from "../../i18n/locales.ts";
import { fillTemplate, getScriptMessages } from "../../i18n/script-messages.ts";
import type { BookingMessages, ScriptMessages } from "../../i18n/script-messages.ts";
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
    localizeServiceTypes,
} from "../config/booking.ts";
import { CONTACT_PROFILE_KEY } from "../config/contact-profile.ts";
import { QUOTE_RULES } from "../config/quote.ts";
import { ContactPrefill } from "../contact/contact-prefill.ts";
import { ContactProfileStore } from "../contact/contact-profile.ts";
import type { Quote } from "../quote/quote.ts";
import { LocalQuoteRepository } from "../quote/quote-repository.ts";
import { createCatalog, describeRequest, describeUnits } from "../quote/quote-summary.ts";
import { createElement, onReady } from "../utils/dom.ts";
import { localeFromHtmlLang } from "../utils/locale.ts";
import { getLocalStorage } from "../utils/storage.ts";

function showConfirmation(booking: Booking, service: BookingService, texts: BookingMessages): void {
    const label = service.getServiceType(booking.serviceId)?.label ?? texts.serviceFallback;
    openOfficialSiteDialog({
        title: texts.created.title,
        summary: fillTemplate(texts.created.summary, {
            service: label,
            date: formatDateLong(booking.date, texts.formatLocale),
            start: booking.start,
            end: booking.end,
        }),
    });
}

function showMissingQuote(texts: BookingMessages): void {
    const notice = document.querySelector<HTMLElement>('[data-js="booking-notice"]');
    if (notice) {
        notice.textContent = texts.form.missingQuote;
        notice.hidden = false;
    }
}

function showQuoteContext(quote: Quote, locale: Locale, texts: BookingMessages): void {
    const title = document.querySelector<HTMLElement>('[data-js="booking-title"]');
    if (title) {
        title.textContent = texts.form.contextTitle;
    }
    const container = document.querySelector<HTMLElement>('[data-js="booking-context"]');
    if (!container) {
        return;
    }
    const catalog = createCatalog({}, locale);
    container.replaceChildren(
        createElement("p", {
            className: "booking-context__label",
            text: texts.form.contextLabel,
        }),
        createElement("h3", { className: "booking-context__title", text: quote.protocol }),
        createElement("p", {
            className: "booking-context__line",
            text: describeRequest(quote, catalog),
        }),
        createElement("p", {
            className: "booking-context__line",
            text: fillTemplate(texts.form.contextLocation, {
                units: describeUnits(quote, catalog),
                city: quote.city,
                state: quote.state,
            }),
        }),
    );
    container.hidden = false;
}

function initBooking(
    formElement: Element,
    listElement: Element,
    context: BookingContext | undefined,
    protocols: ReadonlyMap<string, string>,
    messages: ScriptMessages,
): void {
    const storage = getLocalStorage();
    const serviceTypes = localizeServiceTypes(SERVICE_TYPES, messages.booking.serviceTypes);
    const standardServiceTypes = localizeServiceTypes(
        STANDARD_SERVICE_TYPES,
        messages.booking.serviceTypes,
    );
    const schedule = new Schedule({
        businessHours: BUSINESS_HOURS,
        minLeadDays: BOOKING_RULES.minLeadDays,
        maxDaysAhead: BOOKING_RULES.maxDaysAhead,
    });
    const validator = new BookingValidator({
        schedule,
        serviceTypes,
        notesMaxLength: BOOKING_RULES.notesMaxLength,
        messages,
    });
    const repository = new BookingRepository(storage, BOOKING_RULES.storageKey);
    const service = new BookingService({
        schedule,
        repository,
        validator,
        serviceTypes,
        messages: messages.booking,
    });
    const profileStore = new ContactProfileStore(storage, CONTACT_PROFILE_KEY);
    const prefill = context
        ? null
        : new ContactPrefill(formElement, profileStore, messages.contactProfile);

    const form = new BookingForm(formElement, {
        service,
        validator,
        serviceTypes: context ? serviceTypes : standardServiceTypes,
        dateLimits: schedule.getDateLimits(),
        messages: messages.booking,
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
            showConfirmation(booking, service, messages.booking);
        },
    });
    const list = new BookingList(listElement, {
        service,
        quoteProtocol: (quoteId) => protocols.get(quoteId) ?? null,
        messages: messages.booking,
        onChange: () => {
            form.refreshSlots();
        },
    });

    prefill?.init();
    form.init();
    list.init();
}

async function start(formElement: Element, listElement: Element, locale: Locale): Promise<void> {
    const messages = getScriptMessages(locale);
    const quotes = await new LocalQuoteRepository(
        getLocalStorage(),
        QUOTE_RULES.storageKey,
    ).findAll();
    const protocols = new Map(quotes.map((quote) => [quote.id, quote.protocol]));

    const quoteId = parseQuoteId(window.location.search);
    const quote = quoteId === null ? undefined : quotes.find(({ id }) => id === quoteId);
    if (quoteId !== null && quote === undefined) {
        showMissingQuote(messages.booking);
    }
    if (quote !== undefined) {
        showQuoteContext(quote, locale, messages.booking);
    }
    initBooking(
        formElement,
        listElement,
        quote ? createVisitContext(quote) : undefined,
        protocols,
        messages,
    );
}

onReady(() => {
    const formElement = document.querySelector('[data-js="booking-form"]');
    const listElement = document.querySelector('[data-js="booking-list"]');
    if (formElement && listElement) {
        void start(formElement, listElement, localeFromHtmlLang(document.documentElement.lang));
    }
});
