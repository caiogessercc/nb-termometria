import { createMemoryStorage } from "../utils/storage.ts";
import type { KeyValueStorage } from "../utils/storage.ts";
import { Quote } from "./quote.ts";
import type { QuoteStore } from "./quote-service.ts";

function compareNewestFirst(a: Quote, b: Quote): number {
    return b.createdAt.localeCompare(a.createdAt);
}

/** Guarda os orçamentos no navegador. */
export class LocalQuoteRepository implements QuoteStore {
    readonly #storage: KeyValueStorage;
    readonly #key: string;

    constructor(storage: KeyValueStorage | null, key: string) {
        this.#storage = storage ?? createMemoryStorage();
        this.#key = key;
    }

    findAll(): Promise<Quote[]> {
        return Promise.resolve(this.#readAll());
    }

    findById(id: string): Promise<Quote | null> {
        return Promise.resolve(this.#readAll().find((quote) => quote.id === id) ?? null);
    }

    add(quote: Quote): Promise<boolean> {
        return Promise.resolve(this.#write([quote, ...this.#readAll()]));
    }

    remove(id: string): Promise<boolean> {
        const all = this.#readAll();
        const remaining = all.filter((quote) => quote.id !== id);
        return Promise.resolve(remaining.length !== all.length && this.#write(remaining));
    }

    #readAll(): Quote[] {
        try {
            const raw = this.#storage.getItem(this.#key);
            const parsed: unknown = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(parsed)) {
                return [];
            }
            return (parsed as unknown[])
                .map((item) => Quote.fromJSON(item))
                .filter((quote) => quote !== null)
                .sort(compareNewestFirst);
        } catch {
            return [];
        }
    }

    #write(quotes: readonly Quote[]): boolean {
        try {
            this.#storage.setItem(this.#key, JSON.stringify(quotes));
            return true;
        } catch {
            return false;
        }
    }
}
