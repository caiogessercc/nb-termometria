import { expect, test } from "vitest";
import { getPageSize, getScrollEdges } from "../src/scripts/components/carousel.js";

test("getScrollEdges reconhece começo, meio e fim", () => {
    const base = { scrollWidth: 1000, clientWidth: 400 };
    expect(getScrollEdges({ ...base, scrollLeft: 0 })).toStrictEqual({
        atStart: true,
        atEnd: false,
    });
    expect(getScrollEdges({ ...base, scrollLeft: 300 })).toStrictEqual({
        atStart: false,
        atEnd: false,
    });
    expect(getScrollEdges({ ...base, scrollLeft: 600 })).toStrictEqual({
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
    expect(edges.atEnd).toBe(true);
});

test("sem conteúdo para rolar, os dois lados ficam nas pontas", () => {
    expect(getScrollEdges({ scrollLeft: 0, scrollWidth: 400, clientWidth: 400 })).toStrictEqual({
        atStart: true,
        atEnd: true,
    });
});

test("getPageSize rola a quantidade de slides que cabem na tela", () => {
    expect(getPageSize(1098, 374)).toBe(3 * 374);
    expect(getPageSize(724, 374)).toBe(2 * 374);
    expect(getPageSize(300, 279)).toBe(279);
});

test("getPageSize nunca devolve zero slides e trata passo inválido", () => {
    expect(getPageSize(100, 400)).toBe(400);
    expect(getPageSize(300, 0)).toBe(300);
});
