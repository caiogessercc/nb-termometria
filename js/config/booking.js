/**
 * Regras do agendamento.
 * Para mudar horário, duração ou serviço, edite apenas este arquivo.
 */

/** @typedef {{ id: string, label: string, durationMinutes: number }} ServiceType */

/** @type {ReadonlyArray<ServiceType>} */
export const SERVICE_TYPES = Object.freeze([
    Object.freeze({
        id: "instalacao",
        label: "Instalação de termometria",
        durationMinutes: 120,
    }),
    Object.freeze({
        id: "assistencia",
        label: "Assistência técnica",
        durationMinutes: 60,
    }),
]);

/** Mesmo horário da página de contato. Dias: 0 = domingo ... 6 = sábado. */
export const BUSINESS_HOURS = Object.freeze({
    weekdays: Object.freeze([1, 2, 3, 4, 5]),
    periods: Object.freeze([
        Object.freeze({ start: "07:00", end: "11:00" }),
        Object.freeze({ start: "13:00", end: "17:00" }),
    ]),
});

export const BOOKING_RULES = Object.freeze({
    minLeadDays: 1,
    maxDaysAhead: 60,
    notesMaxLength: 500,
    storageKey: "nb-termometria:agendamentos",
});
