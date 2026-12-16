import type { OptionTexts } from "../../i18n/script-messages.ts";

export interface ServiceType {
    readonly id: string;
    readonly label: string;
    readonly durationMinutes: number;
    readonly onlyInContext?: boolean;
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

export const VISIT_SERVICE_ID = "visita-tecnica";

export const SERVICE_TYPES = [
    { id: "instalacao", label: "Instalação de termometria", durationMinutes: 120 },
    { id: "assistencia", label: "Assistência técnica", durationMinutes: 60 },
    { id: VISIT_SERVICE_ID, label: "Visita técnica", durationMinutes: 120, onlyInContext: true },
] as const satisfies readonly ServiceType[];

export const STANDARD_SERVICE_TYPES: readonly ServiceType[] = SERVICE_TYPES.filter(
    (service: ServiceType) => service.onlyInContext !== true,
);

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

export function localizeServiceTypes(
    types: readonly ServiceType[],
    texts: OptionTexts,
): ServiceType[] {
    return types.map((type) => ({ ...type, label: texts[type.id]?.label ?? type.label }));
}
