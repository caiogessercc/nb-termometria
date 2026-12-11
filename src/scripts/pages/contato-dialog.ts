import { openOfficialSiteDialog } from "../components/official-site-dialog.ts";
import { onReady } from "../utils/dom.ts";

const FORM_SELECTOR = '[data-js="contact-form"]';

function showContactDialog(): void {
    openOfficialSiteDialog({
        title: "Mensagem validada",
        summary: "Os campos do formulário foram conferidos, mas a mensagem não foi enviada.",
    });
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
