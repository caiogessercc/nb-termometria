import { describe, expect, it } from "vitest";
import {
    alternatePaths,
    isLocale,
    localeFromPath,
    localizePath,
    stripLocale,
} from "../src/i18n/routing.ts";

describe("isLocale", () => {
    it("aceita os idiomas conhecidos", () => {
        expect(isLocale("pt-BR")).toBe(true);
        expect(isLocale("en")).toBe(true);
        expect(isLocale("de")).toBe(true);
    });

    it("recusa outros valores", () => {
        expect(isLocale("fr")).toBe(false);
        expect(isLocale(undefined)).toBe(false);
    });
});

describe("localeFromPath", () => {
    it("usa o idioma padrão quando não há prefixo", () => {
        expect(localeFromPath("/sobre/")).toBe("pt-BR");
        expect(localeFromPath("/")).toBe("pt-BR");
    });

    it("lê o prefixo de en e de", () => {
        expect(localeFromPath("/en/sobre/")).toBe("en");
        expect(localeFromPath("/de/")).toBe("de");
    });

    it("não confunde uma pasta que só começa com as letras do idioma", () => {
        expect(localeFromPath("/entrada/")).toBe("pt-BR");
    });
});

describe("stripLocale", () => {
    it("remove o prefixo e mantém o resto", () => {
        expect(stripLocale("/en/produtos/cabo-pendulo/")).toBe("/produtos/cabo-pendulo/");
    });

    it("a pasta do idioma sozinha vira a raiz", () => {
        expect(stripLocale("/de")).toBe("/");
        expect(stripLocale("/de/")).toBe("/");
    });

    it("não altera caminhos do idioma padrão", () => {
        expect(stripLocale("/sobre/")).toBe("/sobre/");
    });
});

describe("localizePath", () => {
    it("não prefixa o idioma padrão", () => {
        expect(localizePath("/sobre/", "pt-BR")).toBe("/sobre/");
        expect(localizePath("/", "pt-BR")).toBe("/");
    });

    it("prefixa en e de, inclusive na raiz", () => {
        expect(localizePath("/sobre/", "en")).toBe("/en/sobre/");
        expect(localizePath("/", "de")).toBe("/de/");
    });

    it("troca o prefixo de um caminho já localizado", () => {
        expect(localizePath("/en/sobre/", "de")).toBe("/de/sobre/");
        expect(localizePath("/de/produtos/", "pt-BR")).toBe("/produtos/");
    });
});

describe("alternatePaths", () => {
    it("lista só o idioma publicado por padrão", () => {
        expect(alternatePaths("/sobre/")).toEqual([{ locale: "pt-BR", path: "/sobre/" }]);
    });

    it("lista a mesma página em cada idioma habilitado", () => {
        expect(alternatePaths("/en/sobre/", ["pt-BR", "en", "de"])).toEqual([
            { locale: "pt-BR", path: "/sobre/" },
            { locale: "en", path: "/en/sobre/" },
            { locale: "de", path: "/de/sobre/" },
        ]);
    });
});
