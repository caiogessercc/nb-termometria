import { expect, test } from "vitest";
import { buildMapUrl } from "../src/scripts/components/map-embed.ts";

test("buildMapUrl monta a URL de incorporação do Google Maps", () => {
    expect(buildMapUrl({ latitude: -12.530182, longitude: -55.728775, zoom: 15 })).toBe(
        "https://www.google.com/maps?q=-12.530182,-55.728775&z=15&output=embed",
    );
});

test("buildMapUrl usa zoom 15 quando não é informado", () => {
    expect(buildMapUrl({ latitude: -12.5, longitude: -55.7 })).toBe(
        "https://www.google.com/maps?q=-12.5,-55.7&z=15&output=embed",
    );
});

test("buildMapUrl rejeita latitude e longitude inválidas", () => {
    expect(() => buildMapUrl({ latitude: Number.NaN, longitude: -55.7 })).toThrow(TypeError);
    expect(() => buildMapUrl({ latitude: 91, longitude: -55.7 })).toThrow(TypeError);
    expect(() => buildMapUrl({ latitude: -12.5, longitude: -181 })).toThrow(TypeError);
});

test("buildMapUrl rejeita zoom fora de 1 a 21 ou não inteiro", () => {
    const point = { latitude: -12.5, longitude: -55.7 };
    expect(() => buildMapUrl({ ...point, zoom: 0 })).toThrow(TypeError);
    expect(() => buildMapUrl({ ...point, zoom: 22 })).toThrow(TypeError);
    expect(() => buildMapUrl({ ...point, zoom: 1.5 })).toThrow(TypeError);
});
