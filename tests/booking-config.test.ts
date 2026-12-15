import { describe, expect, it } from "vitest";
import {
    SERVICE_TYPES,
    STANDARD_SERVICE_TYPES,
    VISIT_SERVICE_ID,
} from "../src/scripts/config/booking.ts";

describe("serviços de agendamento", () => {
    it("define a visita técnica com 2 horas, disponível só em contexto", () => {
        const visit = SERVICE_TYPES.find((service) => service.id === VISIT_SERVICE_ID);

        expect(visit).toMatchObject({ durationMinutes: 120, onlyInContext: true });
    });

    it("mantém a visita técnica fora da lista padrão", () => {
        expect(STANDARD_SERVICE_TYPES.map((service) => service.id)).toEqual([
            "instalacao",
            "assistencia",
        ]);
    });

    it("não repete ids", () => {
        const ids = SERVICE_TYPES.map((service) => service.id);

        expect(new Set(ids).size).toBe(ids.length);
    });
});
