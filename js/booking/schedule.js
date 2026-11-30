import {
    addDays,
    minutesToTime,
    startOfDay,
    timeToMinutes,
    toDateKey,
} from "./date-utils.js";

/** Regras de calendário: dias úteis, horário de funcionamento, antecedência mínima e máxima. */
export class Schedule {
    #weekdays;
    #periods;
    #minLeadDays;
    #maxDaysAhead;

    /**
     * @param {{ businessHours: { weekdays: ReadonlyArray<number>, periods: ReadonlyArray<{start: string, end: string}> },
     *           minLeadDays: number, maxDaysAhead: number }} options
     */
    constructor({ businessHours, minLeadDays, maxDaysAhead }) {
        this.#weekdays = businessHours.weekdays;
        this.#periods = businessHours.periods.map(({ start, end }) => ({
            start: timeToMinutes(start),
            end: timeToMinutes(end),
        }));
        this.#minLeadDays = minLeadDays;
        this.#maxDaysAhead = maxDaysAhead;
    }

    get maxDaysAhead() {
        return this.#maxDaysAhead;
    }

    /**
     * Explica por que a data não pode ser agendada.
     * @param {Date} date
     * @param {Date} [now]
     * @returns {"too-soon"|"too-far"|"closed-day"|null} null = data permitida.
     */
    getDateProblem(date, now = new Date()) {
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

    isBookableDate(date, now = new Date()) {
        return this.getDateProblem(date, now) === null;
    }

    /** Primeira e última data aceitas, no formato do <input type="date">. */
    getDateLimits(now = new Date()) {
        const today = startOfDay(now);
        return {
            min: toDateKey(addDays(today, this.#minLeadDays)),
            max: toDateKey(addDays(today, this.#maxDaysAhead)),
        };
    }

    /**
     * Todos os horários do dia para um serviço com a duração informada.
     * @returns {Array<{ start: string, end: string }>} Vazio se a data não for permitida.
     */
    getSlots(date, durationMinutes, now = new Date()) {
        if (!(durationMinutes > 0) || !this.isBookableDate(date, now)) {
            return [];
        }
        const slots = [];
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
