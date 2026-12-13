import { describe, expect, it } from "vitest";
import { CONTACT_PROFILE_KEY } from "../src/scripts/config/contact-profile.ts";
import { ContactProfileStore, fillEmpty } from "../src/scripts/contact/contact-profile.ts";
import { createMemoryStorage } from "../src/scripts/utils/storage.ts";
import type { KeyValueStorage } from "../src/scripts/utils/storage.ts";

const PROFILE = { name: "Maria da Silva", email: "maria@example.com", phone: "(66) 99999-1234" };

const BROKEN: KeyValueStorage = {
    getItem: () => {
        throw new Error("bloqueado");
    },
    setItem: () => {
        throw new Error("bloqueado");
    },
    removeItem: () => {
        throw new Error("bloqueado");
    },
};

describe("ContactProfileStore", () => {
    it("começa vazio", () => {
        expect(
            new ContactProfileStore(createMemoryStorage(), CONTACT_PROFILE_KEY).load(),
        ).toBeNull();
    });

    it("salva, lê e apaga", () => {
        const store = new ContactProfileStore(createMemoryStorage(), CONTACT_PROFILE_KEY);

        expect(store.save({ ...PROFILE, name: "  Maria da Silva " })).toBe(true);
        expect(store.load()).toEqual(PROFILE);
        expect(store.clear()).toBe(true);
        expect(store.load()).toBeNull();
    });

    it("ignora dados corrompidos ou incompletos", () => {
        const storage = createMemoryStorage();
        const store = new ContactProfileStore(storage, CONTACT_PROFILE_KEY);

        storage.setItem(CONTACT_PROFILE_KEY, "{não é json");
        expect(store.load()).toBeNull();
        storage.setItem(CONTACT_PROFILE_KEY, JSON.stringify({ name: "Maria" }));
        expect(store.load()).toBeNull();
        storage.setItem(CONTACT_PROFILE_KEY, JSON.stringify({ ...PROFILE, phone: " " }));
        expect(store.load()).toBeNull();
        storage.setItem(CONTACT_PROFILE_KEY, "42");
        expect(store.load()).toBeNull();
    });

    it("não quebra quando o navegador bloqueia o armazenamento", () => {
        const store = new ContactProfileStore(BROKEN, CONTACT_PROFILE_KEY);

        expect(store.load()).toBeNull();
        expect(store.save(PROFILE)).toBe(false);
        expect(store.clear()).toBe(false);
    });

    it("usa memória quando não há armazenamento", () => {
        const store = new ContactProfileStore(null, CONTACT_PROFILE_KEY);

        store.save(PROFILE);
        expect(store.load()).toEqual(PROFILE);
    });
});

describe("fillEmpty", () => {
    it("preenche todos os campos vazios", () => {
        expect(fillEmpty({}, PROFILE)).toEqual(PROFILE);
        expect(fillEmpty({ name: "", email: "  ", phone: "" }, PROFILE)).toEqual(PROFILE);
    });

    it("não sobrescreve o que a pessoa já digitou", () => {
        expect(fillEmpty({ name: "João" }, PROFILE)).toEqual({
            email: PROFILE.email,
            phone: PROFILE.phone,
        });
        expect(fillEmpty(PROFILE, PROFILE)).toEqual({});
    });
});
