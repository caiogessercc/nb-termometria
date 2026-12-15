import { VISIT_SERVICE_ID } from "../config/booking.ts";

export interface BookingContact {
    readonly name: string;
    readonly email: string;
    readonly phone: string;
}

export interface BookingContext {
    readonly quoteId: string;
    readonly serviceId: string;
    readonly contact: BookingContact;
}

export interface QuoteReference extends BookingContact {
    readonly id: string;
}

const QUOTE_PARAM = "orcamento";

export function parseQuoteId(search: string): string | null {
    const id = new URLSearchParams(search).get(QUOTE_PARAM)?.trim() ?? "";
    return id === "" ? null : id;
}

export function createVisitContext(quote: QuoteReference): BookingContext {
    return {
        quoteId: quote.id,
        serviceId: VISIT_SERVICE_ID,
        contact: { name: quote.name, email: quote.email, phone: quote.phone },
    };
}
