import { test } from "node:test";
import assert from "node:assert/strict";
import { getPageSize, getScrollEdges } from "../js/components/carousel.js";

test("getScrollEdges reconhece começo, meio e fim", () => {
    const base = { scrollWidth: 1000, clientWidth: 400 };
    assert.deepEqual(getScrollEdges({ ...base, scrollLeft: 0 }), {
        atStart: true,
        atEnd: false,
    });
    assert.deepEqual(getScrollEdges({ ...base, scrollLeft: 300 }), {
        atStart: false,
        atEnd: false,
    });
    assert.deepEqual(getScrollEdges({ ...base, scrollLeft: 600 }), {
        atStart: false,
        atEnd: true,
    });
});

test("getScrollEdges tolera diferença de 1 px (zoom e arredondamento)", () => {
    const edges = getScrollEdges({
        scrollLeft: 599.5,
        scrollWidth: 1000,
        clientWidth: 400,
    });
    assert.equal(edges.atEnd, true);
});

test("sem conteúdo para rolar, os dois lados ficam nas pontas", () => {
    assert.deepEqual(
        getScrollEdges({ scrollLeft: 0, scrollWidth: 400, clientWidth: 400 }),
        { atStart: true, atEnd: true },
    );
});

test("getPageSize rola a quantidade de slides que cabem na tela", () => {
    assert.equal(getPageSize(1098, 374), 3 * 374);
    assert.equal(getPageSize(724, 374), 2 * 374);
    assert.equal(getPageSize(300, 279), 279);
});

test("getPageSize nunca devolve zero slides e trata passo inválido", () => {
    assert.equal(getPageSize(100, 400), 400);
    assert.equal(getPageSize(300, 0), 300);
});
