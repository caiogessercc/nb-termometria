import type { KeyValueStorage } from "../utils/storage.ts";
import { createMemoryStorage } from "../utils/storage.ts";

export const PROFILE_FIELDS = ["name", "email", "phone"] as const;

export type ProfileField = (typeof PROFILE_FIELDS)[number];
export type ContactProfile = Readonly<Record<ProfileField, string>>;

function parseProfile(raw: unknown): ContactProfile | null {
    if (typeof raw !== "object" || raw === null) {
        return null;
    }
    const { name, email, phone } = raw as Record<string, unknown>;
    if (
        typeof name === "string" &&
        typeof email === "string" &&
        typeof phone === "string" &&
        [name, email, phone].every((value) => value.trim() !== "")
    ) {
        return { name, email, phone };
    }
    return null;
}

export function fillEmpty(
    current: Partial<Record<ProfileField, string>>,
    profile: ContactProfile,
): Partial<Record<ProfileField, string>> {
    const filled: Partial<Record<ProfileField, string>> = {};
    for (const field of PROFILE_FIELDS) {
        if ((current[field] ?? "").trim() === "") {
            filled[field] = profile[field];
        }
    }
    return filled;
}

export class ContactProfileStore {
    readonly #storage: KeyValueStorage;
    readonly #key: string;

    constructor(storage: KeyValueStorage | null, key: string) {
        this.#storage = storage ?? createMemoryStorage();
        this.#key = key;
    }

    load(): ContactProfile | null {
        try {
            const raw = this.#storage.getItem(this.#key);
            return raw ? parseProfile(JSON.parse(raw)) : null;
        } catch {
            return null;
        }
    }

    save(profile: ContactProfile): boolean {
        const clean: ContactProfile = {
            name: profile.name.trim(),
            email: profile.email.trim(),
            phone: profile.phone.trim(),
        };
        try {
            this.#storage.setItem(this.#key, JSON.stringify(clean));
            return true;
        } catch {
            return false;
        }
    }

    clear(): boolean {
        try {
            this.#storage.removeItem(this.#key);
            return true;
        } catch {
            return false;
        }
    }
}
