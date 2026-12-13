import {
    CAPACITY_UNITS,
    CONTACT_METHODS,
    QUOTE_RULES,
    REQUEST_TYPES,
    STATES,
    UNIT_TYPES,
} from "../config/quote.ts";
import { CONTACT_PROFILE_KEY } from "../config/contact-profile.ts";
import { openOfficialSiteDialog } from "../components/official-site-dialog.ts";
import { ContactPrefill } from "../contact/contact-prefill.ts";
import { ContactProfileStore } from "../contact/contact-profile.ts";
import type { Quote } from "../quote/quote.ts";
import { QuoteForm } from "../quote/quote-form.ts";
import { QuoteList } from "../quote/quote-list.ts";
import { LocalQuoteRepository } from "../quote/quote-repository.ts";
import { QuoteService } from "../quote/quote-service.ts";
import { createCatalog, describeRequest, describeUnits } from "../quote/quote-summary.ts";
import type { QuoteCatalog } from "../quote/quote-summary.ts";
import { QuoteValidator } from "../quote/quote-validator.ts";
import { onReady } from "../utils/dom.ts";
import { getLocalStorage } from "../utils/storage.ts";

const PRODUCT_INPUTS = 'input[name="productSlugs[]"]';

function preselectProducts(inputs: readonly HTMLInputElement[]): void {
    const slugs = new URLSearchParams(window.location.search).getAll("produto");
    for (const input of inputs) {
        if (slugs.includes(input.value)) {
            input.checked = true;
        }
    }
}

function showConfirmation(quote: Quote, catalog: QuoteCatalog): void {
    const what = `${describeRequest(quote, catalog)}, ${describeUnits(quote, catalog)} em ${quote.city}/${quote.state}`;
    openOfficialSiteDialog({
        title: "Orçamento criado",
        summary:
            `Protocolo ${quote.protocol}: ${what}. ` +
            "O orçamento fica salvo apenas neste navegador.",
    });
}

function initQuote(formElement: Element, listElement: Element): void {
    const productInputs = [...formElement.querySelectorAll<HTMLInputElement>(PRODUCT_INPUTS)];
    const productNames = Object.fromEntries(
        productInputs.map((input) => [
            input.value,
            input.labels?.[0]?.textContent.trim() ?? input.value,
        ]),
    );
    const catalog = createCatalog(productNames);

    const validator = new QuoteValidator({
        requestTypes: REQUEST_TYPES,
        unitTypes: UNIT_TYPES,
        capacityUnits: CAPACITY_UNITS,
        contactMethods: CONTACT_METHODS,
        states: STATES,
        productSlugs: productInputs.map((input) => input.value),
        limits: QUOTE_RULES,
    });
    const storage = getLocalStorage();
    const service = new QuoteService({
        repository: new LocalQuoteRepository(storage, QUOTE_RULES.storageKey),
        validator,
    });
    const profileStore = new ContactProfileStore(storage, CONTACT_PROFILE_KEY);

    const list = new QuoteList(listElement, { service, catalog });
    const prefill = new ContactPrefill(formElement, profileStore);
    const form = new QuoteForm(formElement, {
        service,
        validator,
        catalog,
        onCreated: async (quote, { rememberContact }) => {
            if (rememberContact) {
                profileStore.save({ name: quote.name, email: quote.email, phone: quote.phone });
            }
            prefill.refresh();
            await list.render();
            if (listElement instanceof HTMLElement) {
                listElement.focus();
            }
            showConfirmation(quote, catalog);
        },
    });

    preselectProducts(productInputs);
    prefill.init();
    form.init();
    list.init();
}

onReady(() => {
    const formElement = document.querySelector('[data-js="quote-form"]');
    const listElement = document.querySelector('[data-js="quote-list"]');
    if (formElement && listElement) {
        initQuote(formElement, listElement);
    }
});
