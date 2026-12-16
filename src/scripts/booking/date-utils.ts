const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DEFAULT_FORMAT_LOCALE = "pt-BR";
const LONG_DATE_FORMATS = new Map<string, Intl.DateTimeFormat>();

function longDateFormat(formatLocale: string): Intl.DateTimeFormat {
    let format = LONG_DATE_FORMATS.get(formatLocale);
    if (!format) {
        format = new Intl.DateTimeFormat(formatLocale, {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        });
        LONG_DATE_FORMATS.set(formatLocale, format);
    }
    return format;
}

export function toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

export function parseDateKey(key: string): Date | null {
    const match = DATE_KEY_PATTERN.exec(key);
    if (!match) {
        return null;
    }
    const [year, month, day] = match.slice(1).map(Number);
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

export function timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(":").map(Number);
    if (hours === undefined || minutes === undefined) {
        return Number.NaN;
    }
    return hours * 60 + minutes;
}

export function minutesToTime(total: number): string {
    const hours = String(Math.floor(total / 60)).padStart(2, "0");
    const minutes = String(total % 60).padStart(2, "0");
    return `${hours}:${minutes}`;
}

export function formatDateLong(key: string, formatLocale = DEFAULT_FORMAT_LOCALE): string {
    const date = parseDateKey(key);
    return date ? longDateFormat(formatLocale).format(date) : key;
}
