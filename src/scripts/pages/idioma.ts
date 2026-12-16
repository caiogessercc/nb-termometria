import { redirectTarget } from "../../i18n/detect.ts";

const DECIDED_KEY = "nb-termometria:idioma-decidido";

function wasDecided(): boolean {
    try {
        if (globalThis.sessionStorage.getItem(DECIDED_KEY) !== null) {
            return true;
        }
        globalThis.sessionStorage.setItem(DECIDED_KEY, "1");
    } catch {
        // Sem armazenamento, a detecção roda a cada abertura da Home.
    }
    return false;
}

if (!wasDecided()) {
    const target = redirectTarget(globalThis.location.pathname, globalThis.navigator.languages);
    if (target !== undefined) {
        globalThis.location.replace(target);
    }
}
