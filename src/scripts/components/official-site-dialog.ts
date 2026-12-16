import { fillTemplate } from "../../i18n/script-messages.ts";
import { CONTACT } from "../config/site.ts";
import { createElement } from "../utils/dom.ts";
import { pageMessages } from "../utils/locale.ts";
import { Dialog } from "./dialog.ts";

const OFFICIAL_CONTACT_URL = "https://nbtermometria.com.br/contato/";

export interface OfficialSiteDialogOptions {
    readonly title: string;
    readonly summary: string;
}

export function openOfficialSiteDialog({ title, summary }: OfficialSiteDialogOptions): void {
    const [sales] = CONTACT.phones;
    const { dialog } = pageMessages();
    new Dialog({
        title,
        content: [
            createElement("p", { text: summary }),
            createElement("p", {
                text: fillTemplate(dialog.officialNotice, {
                    label: dialog.salesLabel,
                    number: sales.display,
                }),
            }),
        ],
        actions: [
            {
                label: dialog.officialContact,
                href: OFFICIAL_CONTACT_URL,
                external: true,
                variant: "primary",
            },
            { label: dialog.close, variant: "secondary" },
        ],
    }).open();
}
