import { DEFAULT_BOOKING, fillTemplate } from "../../i18n/script-messages.ts";
import type { BookingMessages } from "../../i18n/script-messages.ts";
import type { ServiceType } from "../config/booking.ts";
import { createElement, isFieldElement } from "../utils/dom.ts";
import type { FieldElement } from "../utils/dom.ts";
import type { Booking } from "./booking.ts";
import type { BookingContext } from "./booking-context.ts";
import { BookingError } from "./booking-error.ts";
import type { BookingErrorMessages } from "./booking-error.ts";
import type { BookingService } from "./booking-service.ts";
import type { BookingField, BookingValidator } from "./booking-validator.ts";
import type { DateLimits } from "./schedule.ts";

const GENERAL_ERROR_SELECTOR = '[data-js="booking-form-error"]';
const CONTACT_SELECTOR = '[data-js="booking-contact"], [data-js="booking-remember"]';
const SLOT_FIELDS = ["serviceId", "date"] as const satisfies readonly BookingField[];

export interface BookedOptions {
    readonly rememberContact: boolean;
}

export interface BookingFormOptions {
    readonly service: BookingService;
    readonly validator: BookingValidator;
    readonly serviceTypes: readonly Pick<ServiceType, "id" | "label">[];
    readonly dateLimits: DateLimits;
    readonly context?: BookingContext;
    readonly messages?: BookingMessages;
    readonly onBooked?: (booking: Booking, options: BookedOptions) => void;
}

function createOption(value: string, text: string): HTMLOptionElement {
    return createElement("option", { text, attrs: { value } });
}

export class BookingForm {
    readonly #form: HTMLFormElement;
    readonly #service: BookingService;
    readonly #validator: BookingValidator;
    readonly #serviceTypes: readonly Pick<ServiceType, "id" | "label">[];
    readonly #dateLimits: DateLimits;
    readonly #context: BookingContext | undefined;
    readonly #texts: BookingMessages;
    readonly #onBooked: (booking: Booking, options: BookedOptions) => void;
    #abort: AbortController | null = null;

    constructor(
        form: Element | null,
        {
            service,
            validator,
            serviceTypes,
            dateLimits,
            context,
            messages = DEFAULT_BOOKING,
            onBooked,
        }: BookingFormOptions,
    ) {
        if (!(form instanceof HTMLFormElement)) {
            throw new TypeError("BookingForm espera um elemento <form>.");
        }
        this.#form = form;
        this.#service = service;
        this.#validator = validator;
        this.#serviceTypes = serviceTypes;
        this.#dateLimits = dateLimits;
        this.#context = context;
        this.#texts = messages;
        this.#onBooked = onBooked ?? (() => undefined);
    }

    init(): void {
        this.destroy();
        this.#abort = new AbortController();
        const { signal } = this.#abort;

        this.#fillServiceOptions();
        this.#applyContext();
        this.#toggleContactFields();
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
        const { form } = this.#texts;
        const select = this.#field("time");
        const previous = select.value;
        select.replaceChildren();

        if (!serviceId || !date) {
            select.append(
                createOption("", serviceId ? form.chooseDate : form.chooseServiceAndDate),
            );
            select.disabled = true;
            return;
        }
        const slots = this.#service.getAvailableSlots(date, serviceId);
        if (slots.length === 0) {
            select.append(createOption("", form.noSlots));
            select.disabled = true;
            return;
        }
        select.disabled = false;
        select.append(createOption("", form.select));
        for (const slot of slots) {
            select.append(
                createOption(
                    slot.start,
                    fillTemplate(form.slot, { start: slot.start, end: slot.end }),
                ),
            );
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
        const context = this.#context;
        const types = context
            ? this.#serviceTypes.filter(({ id }) => id === context.serviceId)
            : this.#serviceTypes;
        const options = types.map(({ id, label }) => createOption(id, label));
        const placeholder = context ? [] : [createOption("", this.#texts.form.select)];
        this.#field("serviceId").replaceChildren(...placeholder, ...options);
    }

    #applyContext(): void {
        const context = this.#context;
        if (!context) {
            return;
        }
        this.#field("serviceId").value = context.serviceId;
        this.#field("name").value = context.contact.name;
        this.#field("email").value = context.contact.email;
        this.#field("phone").value = context.contact.phone;
    }

    #toggleContactFields(): void {
        const hidden = this.#context !== undefined;
        for (const element of this.#form.querySelectorAll<HTMLElement>(CONTACT_SELECTOR)) {
            element.hidden = hidden;
        }
    }

    #handleSubmit(event: SubmitEvent): void {
        event.preventDefault();
        this.#clearAllErrors();
        try {
            const booking = this.#service.book({
                ...this.#readValues(),
                quoteId: this.#context?.quoteId ?? "",
            });
            const rememberContact = this.#wantsToRememberContact();
            this.#form.reset();
            this.#applyContext();
            this.refreshSlots();
            this.#onBooked(booking, { rememberContact });
        } catch (error) {
            if (!(error instanceof BookingError)) {
                throw error;
            }
            this.#showErrors(error.errors);
        }
    }

    #wantsToRememberContact(): boolean {
        const checkbox = this.#form.elements.namedItem("rememberContact");
        return checkbox instanceof HTMLInputElement && checkbox.checked;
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
        let hiddenInvalid = false;
        for (const name of this.#validator.fields) {
            const message = errors[name];
            if (!message) {
                continue;
            }
            const field = this.#field(name);
            if (field.closest("[hidden]")) {
                hiddenInvalid = true;
                continue;
            }
            this.#showError(field, message);
            firstInvalid ??= field;
        }
        const general = errors.form ?? (hiddenInvalid ? this.#texts.form.hiddenFieldError : "");
        if (general) {
            this.#setGeneralError(general);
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
