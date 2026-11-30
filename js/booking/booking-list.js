import { createElement } from "../utils/dom.js";
import { formatDateLong } from "./date-utils.js";

/** Mostra os agendamentos salvos e permite cancelar. */
export class BookingList {
    #container;
    #service;
    #onChange;
    #abort = null;

    /**
     * @param {HTMLElement} container
     * @param {{ service: import("./booking-service.js").BookingService, onChange?: () => void }} options
     */
    constructor(container, { service, onChange }) {
        if (!(container instanceof HTMLElement)) {
            throw new TypeError("BookingList espera um elemento HTML.");
        }
        this.#container = container;
        this.#service = service;
        this.#onChange = onChange ?? (() => {});
    }

    init() {
        this.destroy();
        this.#abort = new AbortController();
        this.#container.addEventListener(
            "click",
            (event) => this.#handleClick(event),
            {
                signal: this.#abort.signal,
            },
        );
        this.render();
    }

    destroy() {
        this.#abort?.abort();
        this.#abort = null;
    }

    /** Redesenha a lista com o que está salvo. */
    render() {
        const bookings = this.#service.list();
        if (bookings.length === 0) {
            this.#container.replaceChildren(
                createElement("p", {
                    className: "booking-list__empty",
                    text: "Você ainda não tem agendamentos neste navegador.",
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

    #createCardContent(booking) {
        const label =
            this.#service.getServiceType(booking.serviceId)?.label ?? "Serviço";
        const when = createElement("p", {
            className: "booking-card__when",
            children: [
                createElement("time", {
                    text: formatDateLong(booking.date),
                    attrs: { datetime: booking.date },
                }),
                `, das ${booking.start} às ${booking.end}`,
            ],
        });
        const content = [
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
                text: "Cancelar",
                attrs: {
                    type: "button",
                    "data-action": "cancel",
                    "data-id": booking.id,
                    "aria-label": `Cancelar ${label} em ${formatDateLong(booking.date)} às ${booking.start}`,
                },
            }),
        );
        return content;
    }

    #handleClick(event) {
        const button =
            event.target instanceof Element
                ? event.target.closest('[data-action="cancel"]')
                : null;
        if (!button) {
            return;
        }
        this.#service.cancel(button.dataset.id);
        this.render();
        this.#container.focus({ preventScroll: true });
        this.#onChange();
    }
}
