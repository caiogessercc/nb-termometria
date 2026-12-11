export interface ServiceType {
    readonly id: string;
    readonly label: string;
    readonly durationMinutes: number;
}

export interface BusinessPeriod {
    readonly start: string;
    readonly end: string;
}

export interface BusinessHours {
    readonly weekdays: readonly number[];
    readonly periods: readonly BusinessPeriod[];
}

export interface BookingRules {
    readonly minLeadDays: number;
    readonly maxDaysAhead: number;
    readonly notesMaxLength: number;
    readonly storageKey: string;
}

export const SERVICE_TYPES = [
    { id: "instalacao", label: "Instalação de termometria", durationMinutes: 120 },
    { id: "assistencia", label: "Assistência técnica", durationMinutes: 60 },
] as const satisfies readonly ServiceType[];

export const BUSINESS_HOURS: BusinessHours = {
    weekdays: [1, 2, 3, 4, 5],
    periods: [
        { start: "07:00", end: "11:00" },
        { start: "13:00", end: "17:00" },
    ],
};

export const BOOKING_RULES: BookingRules = {
    minLeadDays: 1,
    maxDaysAhead: 60,
    notesMaxLength: 500,
    storageKey: "nb-termometria:agendamentos",
};
