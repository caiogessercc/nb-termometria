import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMapUrl } from "../js/components/map-embed.js";

test("buildMapUrl monta a URL de incorporação do Google Maps", () => {
    assert.equal(
        buildMapUrl({ latitude: -12.530182, longitude: -55.728775, zoom: 15 }),
        "https://www.google.com/maps?q=-12.530182,-55.728775&z=15&output=embed",
    );
});

test("buildMapUrl usa zoom 15 quando não é informado", () => {
    assert.equal(
        buildMapUrl({ latitude: -12.5, longitude: -55.7 }),
        "https://www.google.com/maps?q=-12.5,-55.7&z=15&output=embed",
    );
});

test("buildMapUrl rejeita latitude e longitude inválidas", () => {
    assert.throws(
        () => buildMapUrl({ latitude: Number.NaN, longitude: -55.7 }),
        TypeError,
    );
    assert.throws(
        () => buildMapUrl({ latitude: 91, longitude: -55.7 }),
        TypeError,
    );
    assert.throws(
        () => buildMapUrl({ latitude: -12.5, longitude: -181 }),
        TypeError,
    );
});

test("buildMapUrl rejeita zoom fora de 1 a 21 ou não inteiro", () => {
    const point = { latitude: -12.5, longitude: -55.7 };
    assert.throws(() => buildMapUrl({ ...point, zoom: 0 }), TypeError);
    assert.throws(() => buildMapUrl({ ...point, zoom: 22 }), TypeError);
    assert.throws(() => buildMapUrl({ ...point, zoom: 1.5 }), TypeError);
});
