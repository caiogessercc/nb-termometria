import { createMemoryStorage } from "../utils/storage.ts";
import type { KeyValueStorage } from "../utils/storage.ts";
import { Booking } from "./booking.ts";
import type { BookingStore } from "./booking-service.ts";

function compareBookings(a: Booking, b: Booking): number {
    return a.date.localeCompare(b.date) || a.start.localeCompare(b.start);
}

export class BookingRepository implements BookingStore {
    readonly #storage: KeyValueStorage;
    readonly #key: string;

    constructor(storage: KeyValueStorage | null, key: string) {
        this.#storage = storage ?? createMemoryStorage();
        this.#key = key;
    }

    findAll(): Booking[] {
        return this.#read()
            .map((item) => Booking.fromJSON(item))
            .filter((booking) => booking !== null)
            .sort(compareBookings);
    }

    findByDate(date: string): Booking[] {
        return this.findAll().filter((booking) => booking.date === date);
    }

    add(booking: Booking): boolean {
        return this.#write([...this.findAll(), booking]);
    }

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
