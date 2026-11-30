import { Booking } from "./booking.js";
import { BookingError } from "./booking-error.js";
import { parseDateKey, timeToMinutes } from "./date-utils.js";

/** Caso de uso do agendamento: consulta horários livres, agenda e cancela. */
export class BookingService {
    #schedule;
    #repository;
    #validator;
    #serviceTypes;

    /**
     * @param {{ schedule: import("./schedule.js").Schedule,
     *           repository: import("./booking-repository.js").BookingRepository,
     *           validator: import("./booking-validator.js").BookingValidator,
     *           serviceTypes: ReadonlyArray<{id: string, label: string, durationMinutes: number}> }} options
     */
    constructor({ schedule, repository, validator, serviceTypes }) {
        this.#schedule = schedule;
        this.#repository = repository;
        this.#validator = validator;
        this.#serviceTypes = serviceTypes;
    }

    getServiceType(id) {
        return this.#serviceTypes.find((type) => type.id === id) ?? null;
    }

    /** Horários do dia que não conflitam com agendamentos já feitos. */
    getAvailableSlots(dateKey, serviceId, now = new Date()) {
        const type = this.getServiceType(serviceId);
        const date = parseDateKey(dateKey);
        if (!type || !date) {
            return [];
        }
        const booked = this.#repository.findByDate(dateKey);
        return this.#schedule
            .getSlots(date, type.durationMinutes, now)
            .filter((slot) => {
                const start = timeToMinutes(slot.start);
                const end = timeToMinutes(slot.end);
                return !booked.some((booking) =>
                    booking.overlaps(dateKey, start, end),
                );
            });
    }

    /**
     * Valida, confere se o horário ainda está livre e salva.
     * @param {{ name: string, email: string, phone: string, serviceId: string, date: string, time: string, notes?: string }} data
     * @returns {Booking}
     * @throws {BookingError} Com a mensagem de cada campo inválido.
     */
    book(data, now = new Date()) {
        const errors = this.#validator.validate(data, now);
        const canCheckSlot = !errors.serviceId && !errors.date && !errors.time;
        const slot = canCheckSlot
            ? this.getAvailableSlots(data.date, data.serviceId, now).find(
                  (candidate) => candidate.start === data.time,
              )
            : null;
        if (canCheckSlot && !slot) {
            errors.time =
                "Este horário não está mais disponível. Escolha outro.";
        }
        if (Object.keys(errors).length > 0) {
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

    /** @returns {boolean} true se o agendamento existia. */
    cancel(id) {
        return this.#repository.remove(id);
    }

    list() {
        return this.#repository.findAll();
    }
}
