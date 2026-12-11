import { Booking } from "./booking.ts";
import type { BookingStore } from "./booking-service.ts";

type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

function createMemoryStorage(): KeyValueStorage {
    const values = new Map<string, string>();
    return {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => {
            values.set(key, value);
        },
    };
}

function compareBookings(a: Booking, b: Booking): number {
    return a.date.localeCompare(b.date) || a.start.localeCompare(b.start);
}

/** Guarda os agendamentos. */
export class BookingRepository implements BookingStore {
    readonly #storage: KeyValueStorage;
    readonly #key: string;

    /**
     * @param storage
     * @param key
     */
    constructor(storage: KeyValueStorage | null, key: string) {
        this.#storage = storage ?? createMemoryStorage();
        this.#key = key;
    }

    /** @returns Ordenados por data e horário. */
    findAll(): Booking[] {
        return this.#read()
            .map((item) => Booking.fromJSON(item))
            .filter((booking) => booking !== null)
            .sort(compareBookings);
    }

    /** @param date "AAAA-MM-DD" */
    findByDate(date: string): Booking[] {
        return this.findAll().filter((booking) => booking.date === date);
    }

    /** @returns true se conseguiu salvar. */
    add(booking: Booking): boolean {
        return this.#write([...this.findAll(), booking]);
    }

    /** @returns true se o agendamento existia e foi removido. */
    remove(id: string): boolean {
        const all = this.findAll();
        const remaining = all.filter((booking) => booking.id !== id);
        if (remaining.length === all.length) {
            return false;
        }
        return this.#write(remaining);
    }

    #read(): unknown[] {
        try {
            const raw = this.#storage.getItem(this.#key);
            const parsed: unknown = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? (parsed as unknown[]) : [];
        } catch {
            return [];
        }
    }

    #write(bookings: readonly Booking[]): boolean {
        try {
            this.#storage.setItem(this.#key, JSON.stringify(bookings));
            return true;
        } catch {
            return false;
        }
    }
}
