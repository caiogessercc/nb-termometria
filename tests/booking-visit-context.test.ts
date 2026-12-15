import { expect, test } from "vitest";
import { createVisitContext, parseQuoteId } from "../src/scripts/booking/booking-context.ts";
import { VISIT_SERVICE_ID } from "../src/scripts/config/booking.ts";

test("parseQuoteId lê o id do orçamento na query string", () => {
    expect(parseQuoteId("?orcamento=abc-123")).toBe("abc-123");
    expect(parseQuoteId("?produto=x&orcamento=abc-123")).toBe("abc-123");
});

test("parseQuoteId devolve null quando não há id utilizável", () => {
    expect(parseQuoteId("")).toBeNull();
    expect(parseQuoteId("?produto=x")).toBeNull();
    expect(parseQuoteId("?orcamento=")).toBeNull();
    expect(parseQuoteId("?orcamento=%20%20")).toBeNull();
});

test("createVisitContext fixa a visita técnica e herda o contato do orçamento", () => {
    const context = createVisitContext({
        id: "q-1",
        name: "Maria Silva",
        email: "maria@exemplo.com",
        phone: "(66) 98467-5119",
    });

    expect(context).toEqual({
        quoteId: "q-1",
        serviceId: VISIT_SERVICE_ID,
        contact: {
            name: "Maria Silva",
            email: "maria@exemplo.com",
            phone: "(66) 98467-5119",
        },
    });
});
