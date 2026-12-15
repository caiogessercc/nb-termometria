import { describe, expect, it } from "vitest";
import { Booking } from "../src/scripts/booking/booking.ts";

const FIELDS = {
    name: "Maria Souza",
    email: "maria@example.com",
    phone: "+5566999999999",
    serviceId: "visita-tecnica",
    date: "2026-12-21",
    start: "07:00",
    end: "09:00",
};

describe("vínculo do agendamento com o orçamento", () => {
    it("sem orçamento, o quoteId fica vazio e não vai para o JSON", () => {
        const booking = Booking.create(FIELDS);

        expect(booking.quoteId).toBe("");
        expect(booking.toJSON()).not.toHaveProperty("quoteId");
    });

    it("guarda o id do orçamento e o devolve no JSON", () => {
        const booking = Booking.create({ ...FIELDS, quoteId: "q-123" });

        expect(booking.quoteId).toBe("q-123");
        expect(booking.toJSON()).toMatchObject({ quoteId: "q-123" });
    });

    it("recria o vínculo a partir do JSON salvo", () => {
        const original = Booking.create({ ...FIELDS, quoteId: "q-123" });
        const restored = Booking.fromJSON(JSON.parse(JSON.stringify(original)));

        expect(restored?.quoteId).toBe("q-123");
    });

    it("aceita agendamentos antigos, sem quoteId", () => {
        const legacy = Booking.create(FIELDS).toJSON();
        const restored = Booking.fromJSON(legacy);

        expect(restored).not.toBeNull();
        expect(restored?.quoteId).toBe("");
    });

    it("ignora um quoteId que não seja texto", () => {
        const stored = { ...Booking.create(FIELDS).toJSON(), quoteId: 42 };

        expect(Booking.fromJSON(stored)?.quoteId).toBe("");
    });
});
