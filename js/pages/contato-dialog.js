import { onReady } from "../utils/dom.js";
import { openOfficialSiteDialog } from "../components/official-site-dialog.js";

const FORM_SELECTOR = '[data-js="contact-form"]';

/** Avisa que a mensagem foi conferida, mas que nada é enviado à empresa. */
function showContactDialog() {
    openOfficialSiteDialog({
        title: "Mensagem validada",
        summary:
            "Os campos do formulário foram conferidos, mas a mensagem não foi enviada.",
    });
}

/**
 * Envio do formulário de contato: nada é enviado de verdade, então o
 * submit é sempre cancelado. Se os campos forem válidos, abre a dialog.
 * @param {HTMLFormElement} form
 */
onReady(() => {
    const form = document.querySelector(FORM_SELECTOR);
    form?.addEventListener("contact:valid", () => {
        showContactDialog();
        form.reset();
    });
});
