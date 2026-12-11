import { timeToMinutes } from "./date-utils.ts";

export interface BookingData {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly phone: string;
    readonly serviceId: string;
    readonly date: string;
    readonly start: string;
    readonly end: string;
    readonly notes?: string;
    readonly createdAt: string;
}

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
] as const satisfies readonly (keyof BookingData)[];

type StoredBooking = Record<(typeof REQUIRED_FIELDS)[number], string> & { notes?: unknown };

function isStoredBooking(data: unknown): data is StoredBooking {
    if (typeof data !== "object" || data === null) {
        return false;
    }
    const fields = data as Record<string, unknown>;
    return REQUIRED_FIELDS.every((field) => {
        const value = fields[field];
        return typeof value === "string" && value !== "";
    });
}

function generateId(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export class Booking {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly phone: string;
    readonly serviceId: string;
    readonly date: string;
    readonly start: string;
    readonly end: string;
    readonly notes: string;
    readonly createdAt: string;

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
    }: BookingData) {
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

    /**
     * Cria um agendamento novo, gerando o id e a data de criação.
     * @param fields dados do formulário
     * @param now instante de criação
     */
    static create(fields: Omit<BookingData, "id" | "createdAt">, now = new Date()): Booking {
        return new Booking({
            ...fields,
            id: generateId(),
            createdAt: now.toISOString(),
        });
    }

    /**
     * Recria a partir de dados salvos. Devolve null se estiverem corrompidos.
     * @param data valor lido do armazenamento, de origem não confiável
     */
    static fromJSON(data: unknown): Booking | null {
        if (!isStoredBooking(data)) {
            return null;
        }
        return new Booking({
            ...data,
            notes: typeof data.notes === "string" ? data.notes : "",
        });
    }

    get startMinutes(): number {
        return timeToMinutes(this.start);
    }

    get endMinutes(): number {
        return timeToMinutes(this.end);
    }

    /** Diz se este agendamento ocupa algum pedaço do intervalo informado. */
    overlaps(date: string, startMinutes: number, endMinutes: number): boolean {
        return (
            this.date === date && this.startMinutes < endMinutes && startMinutes < this.endMinutes
        );
    }

    toJSON(): Required<BookingData> {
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
