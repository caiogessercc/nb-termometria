import type { ServiceType } from "../config/booking.ts";
import { Booking } from "./booking.ts";
import { BookingError } from "./booking-error.ts";
import type { BookingField, BookingValidator } from "./booking-validator.ts";
import { parseDateKey, timeToMinutes } from "./date-utils.ts";
import type { Schedule, Slot } from "./schedule.ts";

export interface BookingStore {
    findAll(): Booking[];
    findByDate(date: string): Booking[];
    add(booking: Booking): boolean;
    remove(id: string): boolean;
}

export type BookingRequest = Record<Exclude<BookingField, "notes">, string> & {
    notes?: string;
    quoteId?: string;
};

export interface BookingServiceOptions {
    readonly schedule: Schedule;
    readonly repository: BookingStore;
    readonly validator: BookingValidator;
    readonly serviceTypes: readonly ServiceType[];
}

/** Caso de uso do agendamento: consulta horários livres, agenda e cancela. */
export class BookingService {
    readonly #schedule: Schedule;
    readonly #repository: BookingStore;
    readonly #validator: BookingValidator;
    readonly #serviceTypes: readonly ServiceType[];

    constructor({ schedule, repository, validator, serviceTypes }: BookingServiceOptions) {
        this.#schedule = schedule;
        this.#repository = repository;
        this.#validator = validator;
        this.#serviceTypes = serviceTypes;
    }

    getServiceType(id: string): ServiceType | null {
        return this.#serviceTypes.find((type) => type.id === id) ?? null;
    }

    /** Horários do dia que não conflitam com agendamentos já feitos. */
    getAvailableSlots(dateKey: string, serviceId: string, now = new Date()): Slot[] {
        const type = this.getServiceType(serviceId);
        const date = parseDateKey(dateKey);
        if (!type || !date) {
            return [];
        }
        const booked = this.#repository.findByDate(dateKey);
        return this.#schedule.getSlots(date, type.durationMinutes, now).filter((slot) => {
            const start = timeToMinutes(slot.start);
            const end = timeToMinutes(slot.end);
            return !booked.some((booking) => booking.overlaps(dateKey, start, end));
        });
    }

    /**
     * Valida, confere se o horário ainda está livre e salva.
     * @param data dados do formulário
     * @param now instante de referência
     * @throws BookingError com a mensagem de cada campo inválido
     */
    book(data: BookingRequest, now = new Date()): Booking {
        const quoteId = (data.quoteId ?? "").trim();
        const errors = this.#validator.validate(data, now);
        if (!errors.serviceId && this.#requiresQuote(data.serviceId, quoteId)) {
            errors.serviceId = "Este serviço só pode ser agendado a partir de um orçamento.";
        }
        const canCheckSlot = !errors.serviceId && !errors.date && !errors.time;
        const slot = canCheckSlot ? this.#findSlot(data, now) : undefined;
        if (canCheckSlot && !slot) {
            errors.time = "Este horário não está mais disponível. Escolha outro.";
        }
        if (!slot || Object.keys(errors).length > 0) {
            throw new BookingError(errors);
        }

        const booking = Booking.create(
            {
                name: data.name.trim(),
                email: data.email.trim().toLowerCase(),
                phone: data.phone.trim(),
                serviceId: data.serviceId,
                date: data.date,
                start: slot.start,
                end: slot.end,
                notes: (data.notes ?? "").trim(),
                quoteId,
            },
            now,
        );
        if (!this.#repository.add(booking)) {
            throw new BookingError({
                form: "Não foi possível salvar o agendamento neste navegador.",
            });
        }
        return booking;
    }

    cancel(id: string): boolean {
        return this.#repository.remove(id);
    }

    list(): Booking[] {
        return this.#repository.findAll();
    }

    #requiresQuote(serviceId: string, quoteId: string): boolean {
        return quoteId === "" && this.getServiceType(serviceId)?.onlyInContext === true;
    }

    #findSlot(data: BookingRequest, now: Date): Slot | undefined {
        return this.getAvailableSlots(data.date, data.serviceId, now).find(
            (candidate) => candidate.start === data.time,
        );
    }
}
