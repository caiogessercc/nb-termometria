const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const LONG_DATE_FORMAT = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
});

/**
 * Converte uma data local em "AAAA-MM-DD".
 * @param {Date} date
 * @returns {string}
 */
export function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

/**
 * Converte "AAAA-MM-DD" em Date local. Devolve null se o texto ou a data não existirem.
 * @param {string} key
 * @returns {Date|null}
 */
export function parseDateKey(key) {
    const match = DATE_KEY_PATTERN.exec(key ?? "");
    if (!match) {
        return null;
    }
    const [year, month, day] = match.slice(1).map(Number);
    const date = new Date(year, month - 1, day);
    const isSameDay =
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;
    return isSameDay ? date : null;
}

/** @param {Date} date */
export function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * @param {Date} date
 * @param {number} days
 */
export function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/**
 * "07:30" vira 450.
 * @param {string} time
 */
export function timeToMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
}

/**
 * 450 vira "07:30".
 * @param {number} total
 */
export function minutesToTime(total) {
    const hours = String(Math.floor(total / 60)).padStart(2, "0");
    const minutes = String(total % 60).padStart(2, "0");
    return `${hours}:${minutes}`;
}

/**
 * "2026-12-01" vira "terça-feira, 1 de dezembro de 2026".
 * @param {string} key
 */
export function formatDateLong(key) {
    const date = parseDateKey(key);
    return date ? LONG_DATE_FORMAT.format(date) : key;
}
