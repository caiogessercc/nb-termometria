import { DEFAULT_BOOKING, fillTemplate } from "../../i18n/script-messages.ts";
import type { BookingMessages } from "../../i18n/script-messages.ts";
import { createElement } from "../utils/dom.ts";
import type { Booking } from "./booking.ts";
import type { BookingService } from "./booking-service.ts";
import { formatDateLong } from "./date-utils.ts";

export interface BookingListOptions {
    readonly service: BookingService;
    readonly quoteProtocol?: (quoteId: string) => string | null;
    readonly messages?: BookingMessages;
    readonly onChange?: () => void;
}

export class BookingList {
    readonly #container: HTMLElement;
    readonly #service: BookingService;
    readonly #quoteProtocol: (quoteId: string) => string | null;
    readonly #texts: BookingMessages;
    readonly #onChange: () => void;
    #abort: AbortController | null = null;

    constructor(
        container: Element | null,
        { service, quoteProtocol, messages = DEFAULT_BOOKING, onChange }: BookingListOptions,
    ) {
        if (!(container instanceof HTMLElement)) {
            throw new TypeError("BookingList espera um elemento HTML.");
        }
        this.#container = container;
        this.#service = service;
        this.#quoteProtocol = quoteProtocol ?? (() => null);
        this.#texts = messages;
        this.#onChange = onChange ?? (() => undefined);
    }

    init(): void {
        this.destroy();
        this.#abort = new AbortController();
        this.#container.addEventListener(
            "click",
            (event) => {
                this.#handleClick(event);
            },
            { signal: this.#abort.signal },
        );
        this.render();
    }

    destroy(): void {
        this.#abort?.abort();
        this.#abort = null;
    }

    render(): void {
        const bookings = this.#service.list();
        if (bookings.length === 0) {
            this.#container.replaceChildren(
                createElement("p", {
                    className: "booking-list__empty",
                    text: this.#texts.list.empty,
                }),
            );
            return;
        }
        const items = bookings.map((booking) =>
            createElement("li", {
                className: "booking-card",
                children: this.#createCardContent(booking),
            }),
        );
        this.#container.replaceChildren(
            createElement("ul", {
                className: "booking-list__items",
                attrs: { role: "list" },
                children: items,
            }),
        );
    }

    #describeQuote(quoteId: string): string {
        const protocol = this.#quoteProtocol(quoteId);
        const { list } = this.#texts;
        return protocol === null
            ? list.quoteMissing
            : fillTemplate(list.quoteReference, { protocol });
    }

    #createCardContent(booking: Booking): HTMLElement[] {
        const { list, formatLocale, serviceFallback } = this.#texts;
        const label = this.#service.getServiceType(booking.serviceId)?.label ?? serviceFallback;
        const date = formatDateLong(booking.date, formatLocale);
        const when = createElement("p", {
            className: "booking-card__when",
            children: [
                createElement("time", {
                    text: date,
                    attrs: { datetime: booking.date },
                }),
                fillTemplate(list.timeRange, { start: booking.start, end: booking.end }),
            ],
        });
        const content: HTMLElement[] = [
            createElement("h3", {
                className: "booking-card__title",
                text: label,
            }),
            when,
            createElement("p", {
                className: "booking-card__name",
                text: booking.name,
            }),
        ];
        if (booking.quoteId !== "") {
            content.push(
                createElement("p", {
                    className: "booking-card__quote",
                    text: this.#describeQuote(booking.quoteId),
                }),
            );
        }
        if (booking.notes) {
            content.push(
                createElement("p", {
                    className: "booking-card__notes",
                    text: booking.notes,
                }),
            );
        }
        content.push(
            createElement("button", {
                className: "booking-card__cancel button button--secondary",
                text: list.cancel,
                attrs: {
                    type: "button",
                    "data-action": "cancel",
                    "data-id": booking.id,
                    "aria-label": fillTemplate(list.cancelAria, {
                        service: label,
                        date,
                        start: booking.start,
                    }),
                },
            }),
        );
        return content;
    }

    #handleClick(event: MouseEvent): void {
        const button =
            event.target instanceof Element
                ? event.target.closest<HTMLElement>('[data-action="cancel"]')
                : null;
        const id = button?.dataset.id;
        if (id === undefined) {
            return;
        }
        this.#service.cancel(id);
        this.render();
        this.#container.focus({ preventScroll: true });
        this.#onChange();
    }
}
