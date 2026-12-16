import { fillTemplate } from "../../i18n/script-messages.ts";
import { OTHER_OPTION } from "../config/quote.ts";
import { createElement, isFieldElement } from "../utils/dom.ts";
import type { Quote } from "./quote.ts";
import { QuoteError } from "./quote-error.ts";
import type { QuoteErrorMessages } from "./quote-error.ts";
import { normalizeQuoteInput } from "./quote-service.ts";
import type { QuoteService } from "./quote-service.ts";
import { buildSummary } from "./quote-summary.ts";
import type { QuoteCatalog } from "./quote-summary.ts";
import { QUOTE_FIELDS, QUOTE_STEPS } from "./quote-validator.ts";
import type { QuoteErrors, QuoteField, QuoteInput, QuoteValidator } from "./quote-validator.ts";

const GENERAL_ERROR = '[data-js="quote-form-error"]';
const SUMMARY = '[data-js="quote-summary"]';
const REVIEW_INDEX = QUOTE_STEPS.length;

const OTHER_FIELDS = {
    requestType: "requestTypeOther",
    unitType: "unitTypeOther",
} as const satisfies Record<string, QuoteField>;

type OtherGroup = keyof typeof OTHER_FIELDS;

export interface QuoteCreatedContext {
    readonly rememberContact: boolean;
}

export interface QuoteFormOptions {
    readonly service: QuoteService;
    readonly validator: QuoteValidator;
    readonly catalog: QuoteCatalog;
    readonly onCreated: (quote: Quote, context: QuoteCreatedContext) => Promise<void>;
}

function queryRequired(root: ParentNode, selector: string): HTMLElement {
    const element = root.querySelector<HTMLElement>(selector);
    if (!element) {
        throw new TypeError(`Elemento ausente no formulário: ${selector}`);
    }
    return element;
}

function queryButton(root: ParentNode, selector: string): HTMLButtonElement {
    const element = queryRequired(root, selector);
    if (!(element instanceof HTMLButtonElement)) {
        throw new TypeError(`Era esperado um <button>: ${selector}`);
    }
    return element;
}

function toQuoteField(name: string): QuoteField | null {
    const key = name.replace(/\[\]$/, "");
    return QUOTE_FIELDS.find((field) => field === key) ?? null;
}

function isOtherGroup(name: string): name is OtherGroup {
    return name === "requestType" || name === "unitType";
}

export class QuoteForm {
    readonly #form: HTMLFormElement;
    readonly #service: QuoteService;
    readonly #validator: QuoteValidator;
    readonly #catalog: QuoteCatalog;
    readonly #texts: QuoteCatalog["texts"];
    readonly #onCreated: QuoteFormOptions["onCreated"];
    readonly #sections: readonly HTMLElement[];
    readonly #progress: HTMLElement | null;
    readonly #progressItems: readonly HTMLElement[];
    readonly #backButton: HTMLButtonElement;
    readonly #nextButton: HTMLButtonElement;
    readonly #submitButton: HTMLButtonElement;
    #index = 0;
    #editing = false;
    #abort: AbortController | null = null;

    constructor(form: Element | null, options: QuoteFormOptions) {
        if (!(form instanceof HTMLFormElement)) {
            throw new TypeError("QuoteForm espera um elemento <form>.");
        }
        const sections = [
            ...form.querySelectorAll<HTMLElement>('[data-js="quote-step"]'),
            queryRequired(form, '[data-js="quote-review"]'),
        ];
        if (sections.length !== REVIEW_INDEX + 1) {
            throw new TypeError("O formulário não tem as etapas esperadas.");
        }
        this.#form = form;
        this.#service = options.service;
        this.#validator = options.validator;
        this.#catalog = options.catalog;
        this.#texts = options.catalog.texts;
        this.#onCreated = options.onCreated;
        this.#sections = sections;
        this.#progress =
            form.parentElement?.querySelector<HTMLElement>('[data-js="quote-progress"]') ?? null;
        this.#progressItems = this.#progress
            ? [...this.#progress.querySelectorAll<HTMLElement>("[data-step-index]")]
            : [];
        this.#backButton = queryButton(form, '[data-js="quote-back"]');
        this.#nextButton = queryButton(form, '[data-js="quote-next"]');
        this.#submitButton = queryButton(form, '[data-js="quote-submit"]');
    }

    init(): void {
        this.destroy();
        this.#abort = new AbortController();
        const { signal } = this.#abort;

        this.#progress?.removeAttribute("hidden");
        this.#syncOther("requestType");
        this.#syncOther("unitType");
        this.#show(0, false);

        this.#form.addEventListener(
            "click",
            (event) => {
                this.#handleClick(event);
            },
            { signal },
        );
        this.#form.addEventListener(
            "submit",
            (event) => {
                event.preventDefault();
                void this.#handleSubmit();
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

    // ---------- Navegação ----------

    #show(index: number, moveFocus: boolean): void {
        this.#index = index;
        this.#sections.forEach((section, position) => {
            section.hidden = position !== index;
        });
        this.#setGeneralError("");
        this.#updateProgress();
        this.#updateButtons();
        if (index === REVIEW_INDEX) {
            this.#renderSummary();
        }
        if (moveFocus) {
            this.#sections[index]?.querySelector<HTMLElement>(".quote-step__title")?.focus();
        }
    }

    #updateProgress(): void {
        this.#progressItems.forEach((item, position) => {
            if (position === this.#index) {
                item.setAttribute("aria-current", "step");
            } else {
                item.removeAttribute("aria-current");
            }
            if (position < this.#index) {
                item.dataset.state = "done";
            } else {
                item.removeAttribute("data-state");
            }
        });
    }

    #updateButtons(): void {
        const isReview = this.#index === REVIEW_INDEX;
        const { backToReview, next } = this.#texts.form;
        this.#backButton.hidden = this.#index === 0 || this.#editing;
        this.#nextButton.hidden = isReview;
        this.#nextButton.textContent = this.#editing ? backToReview : next;
        this.#submitButton.hidden = !isReview;
    }

    #goNext(): void {
        const step = QUOTE_STEPS[this.#index];
        if (!step) {
            return;
        }
        const errors = this.#validator.validate(this.#readInput(), step.fields);
        if (this.#showErrors(errors, step.fields)) {
            return;
        }
        if (this.#editing) {
            this.#editing = false;
            this.#show(REVIEW_INDEX, true);
            return;
        }
        this.#show(this.#index + 1, true);
    }

    #goBack(): void {
        this.#show(Math.max(0, this.#index - 1), true);
    }

    #edit(stepId: string): void {
        const index = QUOTE_STEPS.findIndex((step) => step.id === stepId);
        if (index >= 0) {
            this.#editing = true;
            this.#show(index, true);
        }
    }

    // ---------- Eventos ----------

    #handleClick(event: MouseEvent): void {
        if (!(event.target instanceof Element)) {
            return;
        }
        const button = event.target.closest<HTMLElement>("button");
        if (!button || !this.#form.contains(button)) {
            return;
        }
        if (button === this.#nextButton) {
            this.#goNext();
        } else if (button === this.#backButton) {
            this.#goBack();
        } else if (button.dataset.action === "edit") {
            this.#edit(button.dataset.step ?? "");
        }
    }

    #handleChange(event: Event): void {
        const target = event.target;
        if (!isFieldElement(target)) {
            return;
        }
        if (target.type === "radio" && isOtherGroup(target.name)) {
            this.#syncOther(target.name);
        }
        const field = toQuoteField(target.name);
        if (field) {
            this.#clearError(field);
        }
    }

    #handleInput(event: Event): void {
        if (!isFieldElement(event.target)) {
            return;
        }
        const field = toQuoteField(event.target.name);
        if (field) {
            this.#clearError(field);
        }
    }

    #handleFocusOut(event: FocusEvent): void {
        const target = event.target;
        if (!isFieldElement(target) || target.type === "radio" || target.type === "checkbox") {
            return;
        }
        const field = toQuoteField(target.name);
        if (!field) {
            return;
        }
        const alreadyInvalid = target.getAttribute("aria-invalid") === "true";
        if (target.value.trim() === "" && !alreadyInvalid) {
            return;
        }
        const message = this.#validator.validateField(field, this.#readInput());
        if (message) {
            this.#showError(field, message);
        } else {
            this.#clearError(field);
        }
    }

    async #handleSubmit(): Promise<void> {
        if (this.#index !== REVIEW_INDEX) {
            this.#goNext();
            return;
        }
        const rememberContact = new FormData(this.#form).get("rememberContact") !== null;
        this.#submitButton.disabled = true;
        try {
            const quote = await this.#service.submit(this.#readInput());
            this.#resetForm();
            await this.#onCreated(quote, { rememberContact });
        } catch (error) {
            if (!(error instanceof QuoteError)) {
                throw error;
            }
            this.#showSubmitErrors(error.errors);
        } finally {
            this.#submitButton.disabled = false;
        }
    }

    // ---------- Dados ----------

    #readInput(): QuoteInput {
        const data = new FormData(this.#form);
        const text = (name: string): string => {
            const value = data.get(name);
            return typeof value === "string" ? value : "";
        };
        return {
            requestType: text("requestType"),
            requestTypeOther: text("requestTypeOther"),
            productSlugs: data
                .getAll("productSlugs[]")
                .filter((value): value is string => typeof value === "string"),
            unitType: text("unitType"),
            unitTypeOther: text("unitTypeOther"),
            unitCount: text("unitCount"),
            capacityValue: text("capacityValue"),
            capacityUnit: text("capacityUnit"),
            city: text("city"),
            state: text("state"),
            name: text("name"),
            company: text("company"),
            phone: text("phone"),
            email: text("email"),
            contactMethod: text("contactMethod"),
            notes: text("notes"),
        };
    }

    #syncOther(group: OtherGroup): void {
        const container = this.#form.querySelector<HTMLElement>(`[data-other-for="${group}"]`);
        const input = container?.querySelector("input");
        if (!container || !input) {
            return;
        }
        const selected = this.#form.querySelector<HTMLInputElement>(
            `input[name="${group}"]:checked`,
        );
        const show = selected?.value === OTHER_OPTION;
        container.hidden = !show;
        input.required = show;
        if (!show) {
            this.#clearError(OTHER_FIELDS[group]);
        }
    }

    #resetForm(): void {
        this.#form.reset();
        this.#syncOther("requestType");
        this.#syncOther("unitType");
        for (const field of QUOTE_FIELDS) {
            this.#clearError(field);
        }
        this.#editing = false;
        this.#show(0, false);
    }

    // ---------- Revisão ----------

    #renderSummary(): void {
        const blocks = buildSummary(normalizeQuoteInput(this.#readInput()), this.#catalog);
        const items = blocks.map((block) =>
            createElement("div", {
                className: "quote-summary__block",
                children: [
                    createElement("div", {
                        className: "quote-summary__header",
                        children: [
                            createElement("h4", {
                                className: "quote-summary__title",
                                text: block.title,
                            }),
                            createElement("button", {
                                className: "button button--secondary",
                                text: this.#texts.form.edit,
                                attrs: {
                                    type: "button",
                                    "data-action": "edit",
                                    "data-step": block.stepId,
                                    "aria-label": fillTemplate(this.#texts.form.editAria, {
                                        title: block.title,
                                    }),
                                },
                            }),
                        ],
                    }),
                    createElement("dl", {
                        className: "quote-summary__list",
                        children: block.rows.map((row) =>
                            createElement("div", {
                                children: [
                                    createElement("dt", { text: row.label }),
                                    createElement("dd", { text: row.value }),
                                ],
                            }),
                        ),
                    }),
                ],
            }),
        );
        queryRequired(this.#form, SUMMARY).replaceChildren(...items);
    }

    // ---------- Erros ----------

    #showErrors(errors: QuoteErrors, order: readonly QuoteField[]): boolean {
        let first: QuoteField | null = null;
        let count = 0;
        for (const field of order) {
            const message = errors[field];
            if (message) {
                this.#showError(field, message);
                first ??= field;
                count += 1;
            }
        }
        if (first === null) {
            return false;
        }
        const { fixOne, fixMany } = this.#texts.form;
        this.#setGeneralError(count === 1 ? fixOne : fillTemplate(fixMany, { count }));
        this.#focusControl(first);
        return true;
    }

    #showSubmitErrors(errors: Readonly<QuoteErrorMessages>): void {
        const step = QUOTE_STEPS.find((candidate) =>
            candidate.fields.some((field) => errors[field] !== undefined),
        );
        if (step) {
            this.#editing = false;
            this.#show(QUOTE_STEPS.indexOf(step), false);
            this.#showErrors(errors, step.fields);
            return;
        }
        this.#setGeneralError(errors.form ?? this.#texts.form.createFailed);
    }

    #control(field: QuoteField): HTMLElement | null {
        return this.#form.querySelector<HTMLElement>(`#quote-${field}`);
    }

    #focusControl(field: QuoteField): void {
        const control = this.#control(field);
        if (isFieldElement(control)) {
            control.focus();
        } else {
            control?.querySelector<HTMLElement>("input")?.focus();
        }
    }

    #showError(field: QuoteField, message: string): void {
        const error = this.#form.querySelector(`[data-error-for="${field}"]`);
        if (error) {
            error.textContent = message;
        }
        const control = this.#control(field);
        if (isFieldElement(control) || control?.getAttribute("role") === "radiogroup") {
            control.setAttribute("aria-invalid", "true");
        }
    }

    #clearError(field: QuoteField): void {
        const error = this.#form.querySelector(`[data-error-for="${field}"]`);
        if (error) {
            error.textContent = "";
        }
        this.#control(field)?.removeAttribute("aria-invalid");
    }

    #setGeneralError(message: string): void {
        const element = this.#form.querySelector(GENERAL_ERROR);
        if (element) {
            element.textContent = message;
        }
    }
}
