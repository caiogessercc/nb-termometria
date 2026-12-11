import { Booking } from "./booking.ts";

/** Armazenamento em memória, usado quando o localStorage não está disponível. */
function createMemoryStorage() {
    const values = new Map();
    return {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => {
            values.set(key, value);
        },
    };
}

function compareBookings(a, b) {
    return a.date.localeCompare(b.date) || a.start.localeCompare(b.start);
}

/** Guarda os agendamentos. */
export class BookingRepository {
    #storage;
    #key;

    /**
     * @param {{ getItem(key: string): string|null, setItem(key: string, value: string): void }|null} storage
     * @param {string} key
     */
    constructor(storage, key) {
        this.#storage = storage ?? createMemoryStorage();
        this.#key = key;
    }

    /** @returns {Booking[]} Ordenados por data e horário. */
    findAll() {
        return this.#read()
            .map((item) => Booking.fromJSON(item))
            .filter((booking) => booking !== null)
            .sort(compareBookings);
    }

    /** @param {string} date "AAAA-MM-DD" */
    findByDate(date) {
        return this.findAll().filter((booking) => booking.date === date);
    }

    /** @returns {boolean} true se conseguiu salvar. */
    add(booking) {
        return this.#write([...this.findAll(), booking]);
    }

    /** @returns {boolean} true se o agendamento existia e foi removido. */
    remove(id) {
        const all = this.findAll();
        const remaining = all.filter((booking) => booking.id !== id);
        if (remaining.length === all.length) {
            return false;
        }
        return this.#write(remaining);
    }

    #read() {
        try {
            const raw = this.#storage.getItem(this.#key);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    #write(bookings) {
        try {
            this.#storage.setItem(this.#key, JSON.stringify(bookings));
            return true;
        } catch {
            return false;
        }
    }
}
