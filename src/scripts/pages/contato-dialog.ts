import { openOfficialSiteDialog } from "../components/official-site-dialog.ts";
import { onReady } from "../utils/dom.ts";
import { pageMessages } from "../utils/locale.ts";

const FORM_SELECTOR = '[data-js="contact-form"]';

function showContactDialog(): void {
    const { validatedTitle, validatedSummary } = pageMessages().contact;
    openOfficialSiteDialog({ title: validatedTitle, summary: validatedSummary });
}

onReady(() => {
    const form = document.querySelector(FORM_SELECTOR);
    if (!(form instanceof HTMLFormElement)) {
        return;
    }
    form.addEventListener("contact:valid", () => {
        showContactDialog();
        form.reset();
    });
});
