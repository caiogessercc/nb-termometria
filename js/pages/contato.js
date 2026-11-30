import { onReady } from "../utils/dom.js";
import {
    CONTACT_FIELDS,
    validateContactField,
    validateContactForm,
} from "../utils/validators.js";

const FORM_SELECTOR = '[data-js="contact-form"]';

function getField(form, name) {
    return form.elements.namedItem(name);
}

function showError(field, message) {
    const errorElement = document.getElementById(`${field.id}-erro`);
    if (errorElement) {
        errorElement.textContent = message;
    }
    field.setAttribute("aria-invalid", "true");
}

function clearError(field) {
    const errorElement = document.getElementById(`${field.id}-erro`);
    if (errorElement) {
        errorElement.textContent = "";
    }
    field.removeAttribute("aria-invalid");
}

function readValues(form) {
    const values = {};
    for (const name of CONTACT_FIELDS) {
        values[name] = getField(form, name)?.value ?? "";
    }
    return values;
}

function showErrors(form, errors) {
    let firstInvalid = null;
    for (const name of CONTACT_FIELDS) {
        const field = getField(form, name);
        if (errors[name]) {
            showError(field, errors[name]);
            firstInvalid ??= field;
        } else {
            clearError(field);
        }
    }
    firstInvalid?.focus();
}

/** Valida tudo; se estiver correto, avisa a página com o evento "contact:valid". */
function handleSubmit(form) {
    const values = readValues(form);
    const errors = validateContactForm(values);
    showErrors(form, errors);
    if (Object.keys(errors).length === 0) {
        form.dispatchEvent(
            new CustomEvent("contact:valid", { detail: values }),
        );
    }
}

function handleFocusOut(event) {
    const field = event.target;
    if (!CONTACT_FIELDS.includes(field.name)) {
        return;
    }
    const message = validateContactField(field.name, field.value);
    if (message) {
        showError(field, message);
    } else {
        clearError(field);
    }
}

function handleInput(event) {
    if (CONTACT_FIELDS.includes(event.target.name)) {
        clearError(event.target);
    }
}

onReady(() => {
    const form = document.querySelector(FORM_SELECTOR);
    if (!form) {
        return;
    }
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        handleSubmit(form);
    });
    form.addEventListener("focusout", handleFocusOut);
    form.addEventListener("input", handleInput);
});
