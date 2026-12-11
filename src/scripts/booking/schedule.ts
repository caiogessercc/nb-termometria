import type { BusinessHours } from "../config/booking.ts";
import { addDays, minutesToTime, startOfDay, timeToMinutes, toDateKey } from "./date-utils.ts";

export type DateProblem = "too-soon" | "too-far" | "closed-day";

export interface Slot {
    readonly start: string;
    readonly end: string;
}

export interface DateLimits {
    readonly min: string;
    readonly max: string;
}

export interface ScheduleOptions {
    readonly businessHours: BusinessHours;
    readonly minLeadDays: number;
    readonly maxDaysAhead: number;
}

interface PeriodInMinutes {
    readonly start: number;
    readonly end: number;
}

/** Regras de calendário: dias úteis, horário de funcionamento, antecedência mínima e máxima. */
export class Schedule {
    readonly #weekdays: readonly number[];
    readonly #periods: readonly PeriodInMinutes[];
    readonly #minLeadDays: number;
    readonly #maxDaysAhead: number;

    constructor({ businessHours, minLeadDays, maxDaysAhead }: ScheduleOptions) {
        this.#weekdays = businessHours.weekdays;
        this.#periods = businessHours.periods.map(({ start, end }) => ({
            start: timeToMinutes(start),
            end: timeToMinutes(end),
        }));
        this.#minLeadDays = minLeadDays;
        this.#maxDaysAhead = maxDaysAhead;
    }

    get maxDaysAhead(): number {
        return this.#maxDaysAhead;
    }

    /**
     * @param date data desejada
     * @param now instante de referência
     * @returns o motivo, ou null quando a data é permitida
     */
    getDateProblem(date: Date, now = new Date()): DateProblem | null {
        const day = startOfDay(date);
        const today = startOfDay(now);
        if (day < addDays(today, this.#minLeadDays)) {
            return "too-soon";
        }
        if (day > addDays(today, this.#maxDaysAhead)) {
            return "too-far";
        }
        if (!this.#weekdays.includes(day.getDay())) {
            return "closed-day";
        }
        return null;
    }

    isBookableDate(date: Date, now = new Date()): boolean {
        return this.getDateProblem(date, now) === null;
    }

    getDateLimits(now = new Date()): DateLimits {
        const today = startOfDay(now);
        return {
            min: toDateKey(addDays(today, this.#minLeadDays)),
            max: toDateKey(addDays(today, this.#maxDaysAhead)),
        };
    }

    /**
     * Todos os horários do dia para um serviço com a duração informada.
     * @param date data desejada
     * @param durationMinutes duração do serviço, em minutos
     * @param now instante de referência
     * @returns os horários, ou vazio se a data não for permitida
     */
    getSlots(date: Date, durationMinutes: number, now = new Date()): Slot[] {
        if (!(durationMinutes > 0) || !this.isBookableDate(date, now)) {
            return [];
        }
        const slots: Slot[] = [];
        for (const period of this.#periods) {
            for (
                let start = period.start;
                start + durationMinutes <= period.end;
                start += durationMinutes
            ) {
                slots.push({
                    start: minutesToTime(start),
                    end: minutesToTime(start + durationMinutes),
                });
            }
        }
        return slots;
    }
}
