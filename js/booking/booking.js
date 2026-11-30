import { timeToMinutes } from "./date-utils.js";

const REQUIRED_FIELDS = [
    "id",
    "name",
    "email",
    "phone",
    "serviceId",
    "date",
    "start",
    "end",
    "createdAt",
];

function generateId() {
    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return crypto.randomUUID();
    }
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Um agendamento confirmado. */
export class Booking {
    /**
     * @param {{ id: string, name: string, email: string, phone: string, serviceId: string,
     *           date: string, start: string, end: string, notes?: string, createdAt: string }} data
     */
    constructor({
        id,
        name,
        email,
        phone,
        serviceId,
        date,
        start,
        end,
        notes = "",
        createdAt,
    }) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.serviceId = serviceId;
        this.date = date;
        this.start = start;
        this.end = end;
        this.notes = notes;
        this.createdAt = createdAt;
        Object.freeze(this);
    }

    /** Cria um agendamento novo, gerando o id e a data de criação. */
    static create(fields, now = new Date()) {
        return new Booking({
            ...fields,
            id: generateId(),
            createdAt: now.toISOString(),
        });
    }

    /** Recria a partir de dados salvos. Devolve null se estiverem corrompidos. */
    static fromJSON(data) {
        const isValid =
            data !== null &&
            typeof data === "object" &&
            REQUIRED_FIELDS.every(
                (field) =>
                    typeof data[field] === "string" && data[field] !== "",
            );
        if (!isValid) {
            return null;
        }
        return new Booking({
            ...data,
            notes: typeof data.notes === "string" ? data.notes : "",
        });
    }

    get startMinutes() {
        return timeToMinutes(this.start);
    }

    get endMinutes() {
        return timeToMinutes(this.end);
    }

    /** Diz se este agendamento ocupa algum pedaço do intervalo informado. */
    overlaps(date, startMinutes, endMinutes) {
        return (
            this.date === date &&
            this.startMinutes < endMinutes &&
            startMinutes < this.endMinutes
        );
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            email: this.email,
            phone: this.phone,
            serviceId: this.serviceId,
            date: this.date,
            start: this.start,
            end: this.end,
            notes: this.notes,
            createdAt: this.createdAt,
        };
    }
}
