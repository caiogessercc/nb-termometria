import { onReady } from "../utils/dom.js";
import { openOfficialSiteDialog } from "../components/official-site-dialog.js";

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
function handleSubmit(form) {
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    showContactDialog();
    form.reset();
}

onReady(() => {
    const form = document.querySelector('[data-js="contact-form"]');
    form?.addEventListener("submit", (event) => {
        event.preventDefault();
        handleSubmit(form);
    });
});
