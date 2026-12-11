import { CONTACT } from "../config/site.ts";
import { createElement } from "../utils/dom.ts";
import { Dialog } from "./dialog.ts";

const OFFICIAL_CONTACT_URL = "https://nbtermometria.com.br/contato/";

export interface OfficialSiteDialogOptions {
    readonly title: string;
    readonly summary: string;
}

/**
 * Abre o diálogo que avisa que este é um site acadêmico (nada é enviado à empresa)
 * e convida a falar com a NB Termometria pelo telefone ou pela página de contato oficial.
 * @param options título e resumo do que acabou de acontecer
 */
export function openOfficialSiteDialog({ title, summary }: OfficialSiteDialogOptions): void {
    const [sales] = CONTACT.phones;
    new Dialog({
        title,
        content: [
            createElement("p", { text: summary }),
            createElement("p", {
                text:
                    "Este site é um projeto acadêmico e nada é enviado à empresa. " +
                    `Para falar com a NB Termometria de verdade, ligue para ${sales.label.toLowerCase()}: ` +
                    `${sales.display}, ou acesse a página de contato do site oficial.`,
            }),
        ],
        actions: [
            {
                label: "Ir ao contato oficial",
                href: OFFICIAL_CONTACT_URL,
                external: true,
                variant: "primary",
            },
            { label: "Fechar", variant: "secondary" },
        ],
    }).open();
}
