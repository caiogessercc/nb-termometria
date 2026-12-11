import type { ServiceType } from "../config/booking.ts";
import { createElement } from "../utils/dom.ts";
import type { Booking } from "./booking.ts";
import { BookingError } from "./booking-error.ts";
import type { BookingErrorMessages } from "./booking-error.ts";
import type { BookingService } from "./booking-service.ts";
import type { BookingField, BookingValidator } from "./booking-validator.ts";
import type { DateLimits } from "./schedule.ts";

const GENERAL_ERROR_SELECTOR = '[data-js="booking-form-error"]';
const SLOT_FIELDS = ["serviceId", "date"] as const satisfies readonly BookingField[];

type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export interface BookingFormOptions {
    readonly service: BookingService;
    readonly validator: BookingValidator;
    readonly serviceTypes: readonly Pick<ServiceType, "id" | "label">[];
    readonly dateLimits: DateLimits;
    readonly onBooked?: (booking: Booking) => void;
}

function createOption(value: string, text: string): HTMLOptionElement {
    return createElement("option", { text, attrs: { value } });
}

function isFieldElement(target: unknown): target is FieldElement {
    return (
        target instanceof HTMLInputElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLTextAreaElement
    );
}

/**
 * Preenche as opções, atualiza os horários livres,
 * mostra os erros e envia os dados ao serviço.
 */
export class BookingForm {
    readonly #form: HTMLFormElement;
    readonly #service: BookingService;
    readonly #validator: BookingValidator;
    readonly #serviceTypes: readonly Pick<ServiceType, "id" | "label">[];
    readonly #dateLimits: DateLimits;
    readonly #onBooked: (booking: Booking) => void;
    #abort: AbortController | null = null;

    constructor(
        form: Element | null,
        { service, validator, serviceTypes, dateLimits, onBooked }: BookingFormOptions,
    ) {
        if (!(form instanceof HTMLFormElement)) {
            throw new TypeError("BookingForm espera um elemento <form>.");
        }
        this.#form = form;
        this.#service = service;
        this.#validator = validator;
        this.#serviceTypes = serviceTypes;
        this.#dateLimits = dateLimits;
        this.#onBooked = onBooked ?? (() => undefined);
    }

    init(): void {
        this.destroy();
        this.#abort = new AbortController();
        const { signal } = this.#abort;

        this.#fillServiceOptions();
        const date = this.#field("date");
        if (date instanceof HTMLInputElement) {
            date.min = this.#dateLimits.min;
            date.max = this.#dateLimits.max;
        }
        this.refreshSlots();

        this.#form.addEventListener(
            "submit",
            (event) => {
                this.#handleSubmit(event);
            },
            { signal },
        );
        this.#form.addEventListener(
            "change",
            (event) => {
                this.#handleChange(event);
            },
            { signal },
        );
        this.#form.addEventListener(
            "input",
            (event) => {
                this.#handleInput(event);
            },
            { signal },
        );
        this.#form.addEventListener(
            "focusout",
            (event) => {
                this.#handleFocusOut(event);
            },
            { signal },
        );
    }

    destroy(): void {
        this.#abort?.abort();
        this.#abort = null;
    }

    refreshSlots(): void {
        const { serviceId, date } = this.#readValues();
        const select = this.#field("time");
        const previous = select.value;
        select.replaceChildren();

        if (!serviceId || !date) {
            select.append(createOption("", "Escolha o serviço e a data primeiro"));
            select.disabled = true;
            return;
        }
        const slots = this.#service.getAvailableSlots(date, serviceId);
        if (slots.length === 0) {
            select.append(createOption("", "Sem horários disponíveis nesta data"));
            select.disabled = true;
            return;
        }
        select.disabled = false;
        select.append(createOption("", "Selecione..."));
        for (const slot of slots) {
            select.append(createOption(slot.start, `${slot.start} às ${slot.end}`));
        }
        if (slots.some((slot) => slot.start === previous)) {
            select.value = previous;
        }
    }

    #field(name: BookingField): FieldElement {
        const element = this.#form.elements.namedItem(name);
        if (!isFieldElement(element)) {
            throw new TypeError(`Campo "${name}" ausente ou de tipo inesperado no formulário.`);
        }
        return element;
    }

    #isField(target: EventTarget | null): target is FieldElement {
        return (
            isFieldElement(target) && this.#validator.fields.some((name) => name === target.name)
        );
    }

    #readValues(): Record<BookingField, string> {
        return {
            name: this.#field("name").value,
            email: this.#field("email").value,
            phone: this.#field("phone").value,
            serviceId: this.#field("serviceId").value,
            date: this.#field("date").value,
            time: this.#field("time").value,
            notes: this.#field("notes").value,
        };
    }

    #fillServiceOptions(): void {
        const options = this.#serviceTypes.map(({ id, label }) => createOption(id, label));
        this.#field("serviceId").replaceChildren(createOption("", "Selecione..."), ...options);
    }

    #handleSubmit(event: SubmitEvent): void {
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

    #handleChange(event: Event): void {
        const target = event.target;
        if (isFieldElement(target) && SLOT_FIELDS.some((name) => name === target.name)) {
            this.refreshSlots();
            this.#clearError(this.#field("time"));
        }
    }

    #handleInput(event: Event): void {
        if (this.#isField(event.target)) {
            this.#clearError(event.target);
        }
    }

    #handleFocusOut(event: FocusEvent): void {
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

    #showErrors(errors: Readonly<BookingErrorMessages>): void {
        let firstInvalid: FieldElement | null = null;
        for (const name of this.#validator.fields) {
            const message = errors[name];
            if (message) {
                const field = this.#field(name);
                this.#showError(field, message);
                firstInvalid ??= field;
            }
        }
        if (errors.form) {
            this.#setGeneralError(errors.form);
        }
        firstInvalid?.focus();
    }

    #showError(field: FieldElement, message: string): void {
        const errorElement = document.getElementById(`${field.id}-erro`);
        if (errorElement) {
            errorElement.textContent = message;
        }
        field.setAttribute("aria-invalid", "true");
    }

    #clearError(field: FieldElement): void {
        const errorElement = document.getElementById(`${field.id}-erro`);
        if (errorElement) {
            errorElement.textContent = "";
        }
        field.removeAttribute("aria-invalid");
    }

    #clearAllErrors(): void {
        for (const name of this.#validator.fields) {
            this.#clearError(this.#field(name));
        }
        this.#setGeneralError("");
    }

    #setGeneralError(message: string): void {
        const element = this.#form.querySelector(GENERAL_ERROR_SELECTOR);
        if (element) {
            element.textContent = message;
        }
    }
}
