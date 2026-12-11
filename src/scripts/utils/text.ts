/**
 * @param value valor vindo de um campo ou de dados externos
 */
export function toText(value: unknown): string {
    if (typeof value === "string") {
        return value;
    }
    if (typeof value === "number" || typeof value === "bigint") {
        return String(value);
    }
    return "";
}
