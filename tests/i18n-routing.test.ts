import { describe, expect, it } from "vitest";
import {
    alternatePaths,
    isLocale,
    localeFromPath,
    localesFor,
    localizeLink,
    localizePath,
    staticPathsFor,
    stripLocale,
} from "../src/i18n/routing.ts";

const ALL = ["pt-BR", "en", "de"] as const;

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

describe("localesFor", () => {
    it("uma página sem registro existe só no idioma padrão", () => {
        expect(localesFor("/pagina-inexistente/")).toEqual(["pt-BR"]);
        expect(localesFor("/en/pagina-inexistente/")).toEqual(["pt-BR"]);
    });
});

describe("localizeLink", () => {
    it("localiza quando a página existe no idioma", () => {
        expect(localizeLink("/sobre/", "en", ALL)).toBe("/en/sobre/");
    });

    it("cai para o idioma padrão quando a página não existe no idioma", () => {
        expect(localizeLink("/produtos/", "de", ["pt-BR"])).toBe("/produtos/");
    });

    it("não deixa um prefixo para trás ao cair para o idioma padrão", () => {
        expect(localizeLink("/en/produtos/", "de", ["pt-BR"])).toBe("/produtos/");
    });
});

describe("alternatePaths", () => {
    it("lista só o idioma padrão para uma página sem tradução", () => {
        expect(alternatePaths("/pagina-inexistente/")).toEqual([
            { locale: "pt-BR", path: "/pagina-inexistente/" },
        ]);
    });

    it("lista a mesma página em cada idioma disponível", () => {
        expect(alternatePaths("/en/sobre/", ALL)).toEqual([
            { locale: "pt-BR", path: "/sobre/" },
            { locale: "en", path: "/en/sobre/" },
            { locale: "de", path: "/de/sobre/" },
        ]);
    });
});

describe("staticPathsFor", () => {
    it("o idioma padrão fica sem parâmetro e os outros levam o prefixo", () => {
        expect(staticPathsFor("/sobre/", ALL)).toEqual([
            { params: { lang: undefined }, props: { locale: "pt-BR" } },
            { params: { lang: "en" }, props: { locale: "en" } },
            { params: { lang: "de" }, props: { locale: "de" } },
        ]);
    });
});

describe("localesFor com seções", () => {
    const sections = { "/produtos/": ALL };

    it("uma página dentro de uma seção traduzida existe nos idiomas da seção", () => {
        expect(localesFor("/produtos/", {}, sections)).toEqual(ALL);
        expect(localesFor("/produtos/cabo-pendulo/", {}, sections)).toEqual(ALL);
        expect(localesFor("/en/produtos/cabo-pendulo/", {}, sections)).toEqual(ALL);
    });

    it("uma página fora da seção continua só no idioma padrão", () => {
        expect(localesFor("/sobre/", {}, sections)).toEqual(["pt-BR"]);
    });

    it("o registro exato da página vale mais que o da seção", () => {
        expect(localesFor("/produtos/x/", { "/produtos/x/": ["pt-BR"] }, sections)).toEqual([
            "pt-BR",
        ]);
    });
});
