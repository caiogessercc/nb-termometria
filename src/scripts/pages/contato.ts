import { isFieldElement, onReady } from "../utils/dom.ts";
import type { FieldElement } from "../utils/dom.ts";
import { pageMessages } from "../utils/locale.ts";
import { CONTACT_FIELDS, validateContactField, validateContactForm } from "../utils/validators.ts";
import type { ContactErrors, ContactField } from "../utils/validators.ts";

const FORM_SELECTOR = '[data-js="contact-form"]';

type ContactValues = Record<ContactField, string>;

declare global {
    interface HTMLElementEventMap {
        "contact:valid": CustomEvent<ContactValues>;
    }
}

function getField(form: HTMLFormElement, name: ContactField): FieldElement | null {
    const element = form.elements.namedItem(name);
    return isFieldElement(element) ? element : null;
}

function isContactControl(target: EventTarget | null): target is FieldElement {
    return isFieldElement(target) && CONTACT_FIELDS.some((name) => name === target.name);
}

function showError(field: FieldElement, message: string): void {
    const errorElement = document.getElementById(`${field.id}-erro`);
    if (errorElement) {
        errorElement.textContent = message;
    }
    field.setAttribute("aria-invalid", "true");
}

function clearError(field: FieldElement): void {
    const errorElement = document.getElementById(`${field.id}-erro`);
    if (errorElement) {
        errorElement.textContent = "";
    }
    field.removeAttribute("aria-invalid");
}

function readValues(form: HTMLFormElement): ContactValues {
    const read = (name: ContactField): string => getField(form, name)?.value ?? "";
    return {
        nome: read("nome"),
        email: read("email"),
        telefone: read("telefone"),
        assunto: read("assunto"),
        mensagem: read("mensagem"),
    };
}

function showErrors(form: HTMLFormElement, errors: ContactErrors): void {
    let firstInvalid: FieldElement | null = null;
    for (const name of CONTACT_FIELDS) {
        const field = getField(form, name);
        if (!field) {
            continue;
        }
        const message = errors[name];
        if (message) {
            showError(field, message);
            firstInvalid ??= field;
        } else {
            clearError(field);
        }
    }
    firstInvalid?.focus();
}

function handleSubmit(form: HTMLFormElement): void {
    const values = readValues(form);
    const errors = validateContactForm(values, pageMessages().validation);
    showErrors(form, errors);
    if (Object.keys(errors).length === 0) {
        form.dispatchEvent(new CustomEvent("contact:valid", { detail: values }));
    }
}

function handleFocusOut(event: FocusEvent): void {
    const field = event.target;
    if (!isContactControl(field)) {
        return;
    }
    const message = validateContactField(field.name, field.value, pageMessages().validation);
    if (message) {
        showError(field, message);
    } else {
        clearError(field);
    }
}

function handleInput(event: Event): void {
    if (isContactControl(event.target)) {
        clearError(event.target);
    }
}

onReady(() => {
    const form = document.querySelector(FORM_SELECTOR);
    if (!(form instanceof HTMLFormElement)) {
        return;
    }
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        handleSubmit(form);
    });
    form.addEventListener("focusout", handleFocusOut);
    form.addEventListener("input", handleInput);
});
