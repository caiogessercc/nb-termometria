const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const LONG_DATE_FORMAT = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
});

/**
 * Converte uma data local em "AAAA-MM-DD".
 * @param date data local
 */
export function toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

/**
 * Converte "AAAA-MM-DD" em Date local. Devolve null se o texto ou a data não existirem.
 * @param key data no formato "AAAA-MM-DD"
 */
export function parseDateKey(key: string): Date | null {
    const match = DATE_KEY_PATTERN.exec(key);
    if (!match) {
        return null;
    }
    const [year, month, day] = match.slice(1).map(Number);
    // Com noUncheckedIndexedAccess cada item é `number | undefined`, embora a regex garanta os três.
    if (year === undefined || month === undefined || day === undefined) {
        return null;
    }
    const date = new Date(year, month - 1, day);
    const isSameDay =
        date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
    return isSameDay ? date : null;
}

export function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/**
 * "07:30" vira 450. Texto fora do formato "HH:MM" vira NaN.
 * @param time horário no formato "HH:MM"
 */
export function timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(":").map(Number);
    if (hours === undefined || minutes === undefined) {
        return Number.NaN;
    }
    return hours * 60 + minutes;
}

/**
 * 450 vira "07:30".
 * @param total minutos desde a meia-noite
 */
export function minutesToTime(total: number): string {
    const hours = String(Math.floor(total / 60)).padStart(2, "0");
    const minutes = String(total % 60).padStart(2, "0");
    return `${hours}:${minutes}`;
}

/**
 * "2026-12-01" vira "terça-feira, 1 de dezembro de 2026".
 * @param key data no formato "AAAA-MM-DD"
 */
export function formatDateLong(key: string): string {
    const date = parseDateKey(key);
    return date ? LONG_DATE_FORMAT.format(date) : key;
}
