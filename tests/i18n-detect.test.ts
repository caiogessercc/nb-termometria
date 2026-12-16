import { describe, expect, it } from "vitest";
import { pickLocale, redirectTarget } from "../src/i18n/detect.ts";

const ALL = ["pt-BR", "en", "de"] as const;

describe("pickLocale", () => {
    it("usa o idioma base da tag do navegador", () => {
        expect(pickLocale(["en-US"], ALL)).toBe("en");
        expect(pickLocale(["de-AT"], ALL)).toBe("de");
    });

    it("português na frente mantém o padrão", () => {
        expect(pickLocale(["pt-BR", "en"], ALL)).toBe("pt-BR");
        expect(pickLocale(["pt-PT"], ALL)).toBe("pt-BR");
    });

    it("segue a ordem de preferência e ignora idiomas que o site não tem", () => {
        expect(pickLocale(["fr", "en"], ALL)).toBe("en");
        expect(pickLocale(["de", "en"], ALL)).toBe("de");
    });

    it("sem idioma conhecido, usa o padrão", () => {
        expect(pickLocale(["fr", "es"], ALL)).toBe("pt-BR");
        expect(pickLocale([], ALL)).toBe("pt-BR");
    });

    it("só considera os idiomas disponíveis", () => {
        expect(pickLocale(["en-US", "de"], ["pt-BR", "de"])).toBe("de");
        expect(pickLocale(["en-US"], ["pt-BR"])).toBe("pt-BR");
    });
});

describe("redirectTarget", () => {
    it("leva a Home para o idioma do navegador", () => {
        expect(redirectTarget("/", ["en-US"], ALL)).toBe("/en/");
        expect(redirectTarget("/", ["de"], ALL)).toBe("/de/");
    });

    it("não redireciona quando o navegador está em português", () => {
        expect(redirectTarget("/", ["pt-BR", "en"], ALL)).toBeUndefined();
    });

    it("só redireciona a Home, nunca as outras páginas", () => {
        expect(redirectTarget("/sobre/", ["en-US"], ALL)).toBeUndefined();
        expect(redirectTarget("/en/", ["de"], ALL)).toBeUndefined();
    });

    it("não redireciona para um idioma em que a Home ainda não existe", () => {
        expect(redirectTarget("/", ["en-US"], ["pt-BR"])).toBeUndefined();
    });
});
