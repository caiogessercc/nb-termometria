import { onReady } from "../utils/dom.js";
import { openOfficialSiteDialog } from "../components/official-site-dialog.js";

const CONTACT_VALID_EVENT = "contact:valid";

function showContactDialog() {
    openOfficialSiteDialog({
        title: "Mensagem validada",
        summary:
            "Os campos do formulário foram conferidos, mas a mensagem não foi enviada.",
    });
}

onReady(() => {
    const form = document.querySelector('[data-js="contact-form"]');
    form?.addEventListener(CONTACT_VALID_EVENT, showContactDialog);
});
