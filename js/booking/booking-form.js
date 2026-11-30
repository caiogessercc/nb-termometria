import { createElement } from "../utils/dom.js";
import { BookingError } from "./booking-error.js";

const GENERAL_ERROR_SELECTOR = '[data-js="booking-form-error"]';
const SLOT_FIELDS = Object.freeze(["serviceId", "date"]);

function createOption(value, text) {
    return createElement("option", { text, attrs: { value } });
}

/**
 * Controla o formulário: preenche as opções, atualiza os horários livres,
 * mostra os erros e envia os dados ao serviço.
 */
export class BookingForm {
    #form;
    #service;
    #validator;
    #serviceTypes;
    #dateLimits;
    #onBooked;
    #abort = null;

    /**
     * @param {HTMLFormElement} form
     * @param {{ service: import("./booking-service.js").BookingService,
     *           validator: import("./booking-validator.js").BookingValidator,
     *           serviceTypes: ReadonlyArray<{id: string, label: string}>,
     *           dateLimits: { min: string, max: string },
     *           onBooked?: (booking: import("./booking.js").Booking) => void }} options
     */
    constructor(
        form,
        { service, validator, serviceTypes, dateLimits, onBooked },
    ) {
        if (!(form instanceof HTMLFormElement)) {
            throw new TypeError("BookingForm espera um elemento <form>.");
        }
        this.#form = form;
        this.#service = service;
        this.#validator = validator;
        this.#serviceTypes = serviceTypes;
        this.#dateLimits = dateLimits;
        this.#onBooked = onBooked ?? (() => {});
    }

    /** Monta as opções e registra os eventos. */
    init() {
        this.destroy();
        this.#abort = new AbortController();
        const { signal } = this.#abort;

        this.#fillServiceOptions();
        this.#field("date").min = this.#dateLimits.min;
        this.#field("date").max = this.#dateLimits.max;
        this.refreshSlots();

        this.#form.addEventListener(
            "submit",
            (event) => this.#handleSubmit(event),
            { signal },
        );
        this.#form.addEventListener(
            "change",
            (event) => this.#handleChange(event),
            { signal },
        );
        this.#form.addEventListener(
            "input",
            (event) => this.#handleInput(event),
            { signal },
        );
        this.#form.addEventListener(
            "focusout",
            (event) => this.#handleFocusOut(event),
            { signal },
        );
    }

    /** Remove os eventos. */
    destroy() {
        this.#abort?.abort();
        this.#abort = null;
    }

    /** Recalcula os horários livres para o serviço e a data escolhidos. */
    refreshSlots() {
        const { serviceId, date } = this.#readValues();
        const select = this.#field("time");
        const previous = select.value;
        select.replaceChildren();

        if (!serviceId || !date) {
            select.append(
                createOption("", "Escolha o serviço e a data primeiro"),
            );
            select.disabled = true;
            return;
        }
        const slots = this.#service.getAvailableSlots(date, serviceId);
        if (slots.length === 0) {
            select.append(
                createOption("", "Sem horários disponíveis nesta data"),
            );
            select.disabled = true;
            return;
        }
        select.disabled = false;
        select.append(createOption("", "Selecione..."));
        for (const slot of slots) {
            select.append(
                createOption(slot.start, `${slot.start} às ${slot.end}`),
            );
        }
        if (slots.some((slot) => slot.start === previous)) {
            select.value = previous;
        }
    }

    #field(name) {
        return this.#form.elements.namedItem(name);
    }

    #isField(element) {
        return (
            element instanceof HTMLElement &&
            this.#validator.fields.includes(element.name)
        );
    }

    #readValues() {
        const values = {};
        for (const name of this.#validator.fields) {
            values[name] = this.#field(name)?.value ?? "";
        }
        return values;
    }

    #fillServiceOptions() {
        const options = this.#serviceTypes.map(({ id, label }) =>
            createOption(id, label),
        );
        this.#field("serviceId").replaceChildren(
            createOption("", "Selecione..."),
            ...options,
        );
    }

    #handleSubmit(event) {
        event.preventDefault();
        this.#clearAllErrors();
        try {
            const booking = this.#service.book(this.#readValues());
            this.#form.reset();
            this.refreshSlots();
            this.#onBooked(booking);
        } catch (error) {
            if (!(error instanceof BookingError)) {
                throw error;
            }
            this.#showErrors(error.errors);
        }
    }

    #handleChange(event) {
        if (SLOT_FIELDS.includes(event.target?.name)) {
            this.refreshSlots();
            this.#clearError(this.#field("time"));
        }
    }

    #handleInput(event) {
        if (this.#isField(event.target)) {
            this.#clearError(event.target);
        }
    }

    #handleFocusOut(event) {
        const field = event.target;
        if (!this.#isField(field)) {
            return;
        }
        const message = this.#validator.validateField(field.name, field.value);
        if (message) {
            this.#showError(field, message);
        } else {
            this.#clearError(field);
        }
    }

    #showErrors(errors) {
        let firstInvalid = null;
        for (const name of this.#validator.fields) {
            if (errors[name]) {
                const field = this.#field(name);
                this.#showError(field, errors[name]);
                firstInvalid ??= field;
            }
        }
        if (errors.form) {
            this.#setGeneralError(errors.form);
        }
        firstInvalid?.focus();
    }

    #showError(field, message) {
        const errorElement = document.getElementById(`${field.id}-erro`);
        if (errorElement) {
            errorElement.textContent = message;
        }
        field.setAttribute("aria-invalid", "true");
    }

    #clearError(field) {
        const errorElement = document.getElementById(`${field.id}-erro`);
        if (errorElement) {
            errorElement.textContent = "";
        }
        field.removeAttribute("aria-invalid");
    }

    #clearAllErrors() {
        for (const name of this.#validator.fields) {
            this.#clearError(this.#field(name));
        }
        this.#setGeneralError("");
    }

    #setGeneralError(message) {
        const element = this.#form.querySelector(GENERAL_ERROR_SELECTOR);
        if (element) {
            element.textContent = message;
        }
    }
}
