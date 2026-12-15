import { afterEach, describe, expect, it, vi } from "vitest";
import {
    createMemoryStorage,
    getLocalStorage,
    getSessionStorage,
} from "../src/scripts/utils/storage.ts";

type StorageName = "localStorage" | "sessionStorage";

const CASES: readonly (readonly [string, () => Storage | null, StorageName])[] = [
    ["getLocalStorage", getLocalStorage, "localStorage"],
    ["getSessionStorage", getSessionStorage, "sessionStorage"],
];

afterEach(() => {
    vi.unstubAllGlobals();
});

for (const [name, getStorage, property] of CASES) {
    describe(name, () => {
        it("devolve o armazenamento do navegador", () => {
            const storage = createMemoryStorage();
            vi.stubGlobal("window", { [property]: storage });

            expect(getStorage()).toBe(storage);
        });

        it("devolve null quando o navegador bloqueia o acesso", () => {
            vi.stubGlobal("window", {
                get [property](): never {
                    throw new DOMException("Acesso negado", "SecurityError");
                },
            });

            expect(getStorage()).toBeNull();
        });
    });
}
