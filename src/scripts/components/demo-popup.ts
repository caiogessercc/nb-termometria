import type { KeyValueStorage } from "../utils/storage.ts";
import { openOfficialSiteDialog } from "./official-site-dialog.ts";
import type { OfficialSiteDialogOptions } from "./official-site-dialog.ts";

const SEEN_KEY = "nb-termometria:demonstracao-vista";

function wasSeen(storage: KeyValueStorage | null): boolean {
    try {
        return storage?.getItem(SEEN_KEY) === "1";
    } catch {
        return false;
    }
}

function markSeen(storage: KeyValueStorage | null): void {
    try {
        storage?.setItem(SEEN_KEY, "1");
    } catch {
        // Sem armazenamento disponível, o aviso volta a aparecer em cada carregamento.
    }
}

export function showDemoPopupOnce(
    storage: KeyValueStorage | null,
    content: OfficialSiteDialogOptions,
    open: (content: OfficialSiteDialogOptions) => void = openOfficialSiteDialog,
): boolean {
    if (wasSeen(storage)) {
        return false;
    }
    markSeen(storage);
    open(content);
    return true;
}
