import { expect, test } from "vitest";
import { toText } from "../src/scripts/utils/text.ts";

test("mantém strings como estão", () => {
    expect(toText("")).toBe("");
    expect(toText("Olá")).toBe("Olá");
});

test("converte number e bigint em texto", () => {
    expect(toText(0)).toBe("0");
    expect(toText(42)).toBe("42");
    expect(toText(3.5)).toBe("3.5");
    expect(toText(10n)).toBe("10");
});

test("valores sem texto útil viram string vazia", () => {
    const values: readonly unknown[] = [null, undefined, true, {}, [], Symbol("x")];
    for (const value of values) {
        expect(toText(value)).toBe("");
    }
});
