import { expect, test as base } from "@playwright/test";

const DEMO_SEEN_KEY = "nb-termometria:demonstracao-vista";

export const test = base.extend({
    page: async ({ page }, use) => {
        await page.addInitScript((key: string) => {
            try {
                globalThis.sessionStorage.setItem(key, "1");
            } catch {
                // Sem armazenamento disponível, o popup não é suprimido.
            }
        }, DEMO_SEEN_KEY);
        await use(page);
    },
});

export { expect };
