import { describe, expect, it } from "vitest";
import { getDictionary } from "../src/i18n/dictionary.ts";
import { DEFAULT_LOCALE, LOCALES } from "../src/i18n/locales.ts";

function leaves(value: object, prefix = ""): [string, unknown][] {
    const entries: [string, unknown][] = Object.entries(value);
    return entries.flatMap(([key, child]): [string, unknown][] => {
        if (typeof child === "object" && child !== null) {
            return leaves(child, `${prefix}${key}.`);
        }
        return [[`${prefix}${key}`, child]];
    });
}

describe("dicionários da interface", () => {
    const expectedKeys = leaves(getDictionary(DEFAULT_LOCALE)).map(([path]) => path);

    it.each(LOCALES)("%s tem as mesmas chaves do idioma padrão", (locale) => {
        expect(leaves(getDictionary(locale)).map(([path]) => path)).toEqual(expectedKeys);
    });

    it.each(LOCALES)("%s não tem texto vazio", (locale) => {
        for (const [path, value] of leaves(getDictionary(locale))) {
            expect(typeof value === "string" && value.trim() !== "", path).toBe(true);
        }
    });
});
