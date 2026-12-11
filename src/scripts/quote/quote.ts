import { generateId } from "../utils/id.ts";

export const QUOTE_SCHEMA_VERSION = 1;

export type QuoteStatus = "local";

const PROTOCOL_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const PROTOCOL_SUFFIX_LENGTH = 4;

export interface QuoteData {
    readonly id: string;
    readonly protocol: string;
    readonly schemaVersion: number;
    readonly status: QuoteStatus;
    readonly requestType: string;
    readonly requestTypeOther: string;
    readonly productSlugs: readonly string[];
    readonly unitType: string;
    readonly unitTypeOther: string;
    readonly unitCount: number;
    readonly capacityValue: number | null;
    readonly capacityUnit: string;
    readonly city: string;
    readonly state: string;
    readonly name: string;
    readonly company: string;
    readonly phone: string;
    readonly email: string;
    readonly contactMethod: string;
    readonly notes: string;
    readonly createdAt: string;
}

const REQUIRED_TEXT_FIELDS = [
    "id",
    "protocol",
    "requestType",
    "unitType",
    "city",
    "state",
    "name",
    "phone",
    "email",
    "contactMethod",
    "createdAt",
] as const satisfies readonly (keyof QuoteData)[];

const OPTIONAL_TEXT_FIELDS = [
    "requestTypeOther",
    "unitTypeOther",
    "capacityUnit",
    "company",
    "notes",
] as const satisfies readonly (keyof QuoteData)[];

/**
 * Protocolo legível, no formato ORC-AAAAMMDD-XXXX.
 * @param now instante de criação
 */
export function generateProtocol(now = new Date()): string {
    const day = now.toISOString().slice(0, 10).replaceAll("-", "");
    const bytes = new Uint8Array(PROTOCOL_SUFFIX_LENGTH);
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
        crypto.getRandomValues(bytes);
    } else {
        bytes.forEach((_, index) => {
            bytes[index] = Math.floor(Math.random() * 256);
        });
    }
    const suffix = Array.from(bytes, (byte) => PROTOCOL_ALPHABET[byte % PROTOCOL_ALPHABET.length]);
    return `ORC-${day}-${suffix.join("")}`;
}

export class Quote {
    readonly id: string;
    readonly protocol: string;
    readonly schemaVersion: number;
    readonly status: QuoteStatus;
    readonly requestType: string;
    readonly requestTypeOther: string;
    readonly productSlugs: readonly string[];
    readonly unitType: string;
    readonly unitTypeOther: string;
    readonly unitCount: number;
    readonly capacityValue: number | null;
    readonly capacityUnit: string;
    readonly city: string;
    readonly state: string;
    readonly name: string;
    readonly company: string;
    readonly phone: string;
    readonly email: string;
    readonly contactMethod: string;
    readonly notes: string;
    readonly createdAt: string;

    constructor(data: QuoteData) {
        this.id = data.id;
        this.protocol = data.protocol;
        this.schemaVersion = data.schemaVersion;
        this.status = data.status;
        this.requestType = data.requestType;
        this.requestTypeOther = data.requestTypeOther;
        this.productSlugs = Object.freeze([...data.productSlugs]);
        this.unitType = data.unitType;
        this.unitTypeOther = data.unitTypeOther;
        this.unitCount = data.unitCount;
        this.capacityValue = data.capacityValue;
        this.capacityUnit = data.capacityUnit;
        this.city = data.city;
        this.state = data.state;
        this.name = data.name;
        this.company = data.company;
        this.phone = data.phone;
        this.email = data.email;
        this.contactMethod = data.contactMethod;
        this.notes = data.notes;
        this.createdAt = data.createdAt;
        Object.freeze(this);
    }

    /**
     * Cria um orçamento novo, gerando id, protocolo, versão do esquema e data de criação.
     * @param fields dados do formulário, já validados
     * @param now instante de criação
     */
    static create(
        fields: Omit<QuoteData, "id" | "protocol" | "schemaVersion" | "status" | "createdAt">,
        now = new Date(),
    ): Quote {
        return new Quote({
            ...fields,
            id: generateId(),
            protocol: generateProtocol(now),
            schemaVersion: QUOTE_SCHEMA_VERSION,
            status: "local",
            createdAt: now.toISOString(),
        });
    }

    static fromJSON(data: unknown): Quote | null {
        if (typeof data !== "object" || data === null) {
            return null;
        }
        const fields = data as Record<string, unknown>;
        const text = (key: string): string => {
            const value = fields[key];
            return typeof value === "string" ? value : "";
        };

        const { unitCount, capacityValue, productSlugs } = fields;
        const validCount = typeof unitCount === "number" && Number.isInteger(unitCount);
        const validCapacity =
            capacityValue === null || (typeof capacityValue === "number" && capacityValue > 0);
        const validSlugs =
            Array.isArray(productSlugs) &&
            productSlugs.every((slug): slug is string => typeof slug === "string");
        if (
            !validCount ||
            !validCapacity ||
            !validSlugs ||
            text("status") !== "local" ||
            REQUIRED_TEXT_FIELDS.some((key) => text(key) === "")
        ) {
            return null;
        }

        return new Quote({
            id: text("id"),
            protocol: text("protocol"),
            schemaVersion: typeof fields.schemaVersion === "number" ? fields.schemaVersion : 1,
            status: "local",
            requestType: text("requestType"),
            requestTypeOther: text("requestTypeOther"),
            productSlugs,
            unitType: text("unitType"),
            unitTypeOther: text("unitTypeOther"),
            unitCount,
            capacityValue,
            capacityUnit: text("capacityUnit"),
            city: text("city"),
            state: text("state"),
            name: text("name"),
            company: text("company"),
            phone: text("phone"),
            email: text("email"),
            contactMethod: text("contactMethod"),
            notes: text("notes"),
            createdAt: text("createdAt"),
        });
    }

    toJSON(): QuoteData {
        return {
            id: this.id,
            protocol: this.protocol,
            schemaVersion: this.schemaVersion,
            status: this.status,
            requestType: this.requestType,
            requestTypeOther: this.requestTypeOther,
            productSlugs: [...this.productSlugs],
            unitType: this.unitType,
            unitTypeOther: this.unitTypeOther,
            unitCount: this.unitCount,
            capacityValue: this.capacityValue,
            capacityUnit: this.capacityUnit,
            city: this.city,
            state: this.state,
            name: this.name,
            company: this.company,
            phone: this.phone,
            email: this.email,
            contactMethod: this.contactMethod,
            notes: this.notes,
            createdAt: this.createdAt,
        };
    }
}

export { OPTIONAL_TEXT_FIELDS };
