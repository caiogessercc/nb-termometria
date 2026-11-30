import { createElement } from "../utils/dom.js";
import { CONTACT, SITE } from "../config/site.js";
import { Dialog } from "./dialog.js";

/**
 * Abre o diálogo que avisa que este é um site acadêmico (nada é enviado à empresa)
 * e convida a falar com a NB Termometria pelo telefone ou pelo site oficial.
 * @param {{ title: string, summary: string }} options
 */
export function openOfficialSiteDialog({ title, summary }) {
    const [sales] = CONTACT.phones;
    new Dialog({
        title,
        content: [
            createElement("p", { text: summary }),
            createElement("p", {
                text:
                    "Este site é um projeto acadêmico e nada é enviado à empresa. " +
                    `Para falar com a NB Termometria de verdade, ligue para ${sales.label.toLowerCase()}: ` +
                    `${sales.display}, ou acesse o site oficial.`,
            }),
        ],
        actions: [
            {
                label: "Ir ao site oficial",
                href: SITE.officialUrl,
                external: true,
                variant: "primary",
            },
            { label: "Fechar", variant: "secondary" },
        ],
    }).open();
}
