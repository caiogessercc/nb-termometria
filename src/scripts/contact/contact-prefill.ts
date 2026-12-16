import { DEFAULT_CONTACT_PROFILE } from "../../i18n/script-messages.ts";
import type { ContactProfileMessages } from "../../i18n/script-messages.ts";
import { PROFILE_FIELDS, fillEmpty } from "./contact-profile.ts";
import type { ContactProfileStore, ProfileField } from "./contact-profile.ts";

const NOTICE = '[data-js="contact-profile-notice"]';
const MESSAGE = '[data-js="contact-profile-message"]';
const CLEAR_BUTTON = '[data-js="contact-profile-clear"]';

export class ContactPrefill {
    readonly #form: HTMLFormElement;
    readonly #store: ContactProfileStore;
    readonly #messages: ContactProfileMessages;
    readonly #notice: HTMLElement;
    readonly #message: HTMLElement;
    readonly #clearButton: HTMLElement;
    readonly #remember: HTMLInputElement;
    #abort: AbortController | null = null;

    constructor(
        form: Element | null,
        store: ContactProfileStore,
        messages: ContactProfileMessages = DEFAULT_CONTACT_PROFILE,
    ) {
        if (!(form instanceof HTMLFormElement)) {
            throw new TypeError("ContactPrefill espera um elemento <form>.");
        }
        const notice = form.querySelector<HTMLElement>(NOTICE);
        const message = form.querySelector<HTMLElement>(MESSAGE);
        const clearButton = form.querySelector<HTMLElement>(CLEAR_BUTTON);
        const remember = form.elements.namedItem("rememberContact");
        if (!notice || !message || !clearButton || !(remember instanceof HTMLInputElement)) {
            throw new TypeError("O formulário não tem o bloco de dados de contato salvos.");
        }
        this.#form = form;
        this.#store = store;
        this.#messages = messages;
        this.#notice = notice;
        this.#message = message;
        this.#clearButton = clearButton;
        this.#remember = remember;
    }

    init(): void {
        this.destroy();
        this.#abort = new AbortController();
        this.#clearButton.addEventListener(
            "click",
            () => {
                this.#clear();
            },
            { signal: this.#abort.signal },
        );
        this.refresh();
    }

    destroy(): void {
        this.#abort?.abort();
        this.#abort = null;
    }

    refresh(): void {
        const profile = this.#store.load();
        if (!profile) {
            this.#notice.hidden = true;
            return;
        }
        this.#remember.checked = true;

        const filled = fillEmpty(this.#readCurrent(), profile);
        let count = 0;
        for (const field of PROFILE_FIELDS) {
            const value = filled[field];
            const input = this.#field(field);
            if (value !== undefined && input) {
                input.value = value;
                count += 1;
            }
        }
        if (count > 0) {
            this.#message.textContent = this.#messages.filled;
            this.#clearButton.hidden = false;
            this.#notice.hidden = false;
        }
    }

    #field(name: ProfileField): HTMLInputElement | null {
        const element = this.#form.elements.namedItem(name);
        return element instanceof HTMLInputElement ? element : null;
    }

    #readCurrent(): Partial<Record<ProfileField, string>> {
        const current: Partial<Record<ProfileField, string>> = {};
        for (const field of PROFILE_FIELDS) {
            current[field] = this.#field(field)?.value ?? "";
        }
        return current;
    }

    #clear(): void {
        const profile = this.#store.load();
        this.#store.clear();
        if (profile) {
            for (const field of PROFILE_FIELDS) {
                const input = this.#field(field);
                if (input?.value.trim() === profile[field]) {
                    input.value = "";
                }
            }
        }
        this.#remember.checked = false;
        this.#message.textContent = this.#messages.cleared;
        this.#clearButton.hidden = true;
        this.#notice.tabIndex = -1;
        this.#notice.focus();
    }
}
