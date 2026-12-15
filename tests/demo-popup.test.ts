import { describe, expect, it, vi } from "vitest";
import { showDemoPopupOnce } from "../src/scripts/components/demo-popup.ts";
import { createMemoryStorage } from "../src/scripts/utils/storage.ts";

const CONTENT = { title: "Página de demonstração", summary: "Texto de exemplo." };

describe("showDemoPopupOnce", () => {
    it("abre o popup na primeira visita", () => {
        const open = vi.fn();

        expect(showDemoPopupOnce(createMemoryStorage(), CONTENT, open)).toBe(true);
        expect(open).toHaveBeenCalledExactlyOnceWith(CONTENT);
    });

    it("não abre de novo na mesma sessão", () => {
        const storage = createMemoryStorage();
        const open = vi.fn();

        showDemoPopupOnce(storage, CONTENT, open);

        expect(showDemoPopupOnce(storage, CONTENT, open)).toBe(false);
        expect(open).toHaveBeenCalledTimes(1);
    });

    it("sem armazenamento, abre a cada carregamento", () => {
        const open = vi.fn();

        showDemoPopupOnce(null, CONTENT, open);
        showDemoPopupOnce(null, CONTENT, open);

        expect(open).toHaveBeenCalledTimes(2);
    });

    it("abre mesmo que o armazenamento recuse a escrita", () => {
        const storage = {
            getItem: () => null,
            setItem: () => {
                throw new Error("cota excedida");
            },
            removeItem: () => undefined,
        };
        const open = vi.fn();

        expect(showDemoPopupOnce(storage, CONTENT, open)).toBe(true);
        expect(open).toHaveBeenCalledTimes(1);
    });
});
