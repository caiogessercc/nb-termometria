import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_LOCALE, LOCALES } from "../src/i18n/locales.ts";
import { fillTemplate, getScriptMessages } from "../src/i18n/script-messages.ts";
import { localeFromHtmlLang, pageMessages } from "../src/scripts/utils/locale.ts";
import { validateContactForm, validateMessage } from "../src/scripts/utils/validators.ts";

function leaves(value: object, prefix = ""): [string, string][] {
    const entries: [string, unknown][] = Object.entries(value);
    return entries.flatMap(([key, child]): [string, string][] => {
        if (typeof child === "object" && child !== null) {
            return leaves(child, `${prefix}${key}.`);
        }
        return [[`${prefix}${key}`, typeof child === "string" ? child : ""]];
    });
}

function placeholders(text: string): string[] {
    return (text.match(/\{\w+\}/g) ?? []).sort();
}

describe("mensagens dos scripts", () => {
    const base = leaves(getScriptMessages(DEFAULT_LOCALE));

    it.each(LOCALES)("%s tem as mesmas chaves do idioma padrão", (locale) => {
        const paths = leaves(getScriptMessages(locale)).map(([path]) => path);
        expect(paths).toEqual(base.map(([path]) => path));
    });

    it.each(LOCALES)("%s não tem texto vazio", (locale) => {
        for (const [path, text] of leaves(getScriptMessages(locale))) {
            expect(text.trim() !== "", path).toBe(true);
        }
    });

    it.each(LOCALES)("%s usa os mesmos marcadores do idioma padrão", (locale) => {
        const current = new Map(leaves(getScriptMessages(locale)));
        for (const [path, text] of base) {
            expect(placeholders(current.get(path) ?? ""), path).toEqual(placeholders(text));
        }
    });
});

describe("fillTemplate", () => {
    it("substitui os marcadores pelos valores", () => {
        expect(fillTemplate("Até {max} caracteres.", { max: 1000 })).toBe("Até 1000 caracteres.");
    });

    it("mantém o marcador quando falta o valor", () => {
        expect(fillTemplate("Ligue para {label}.", {})).toBe("Ligue para {label}.");
    });
});

describe("localeFromHtmlLang", () => {
    it("reconhece os idiomas do site e cai em pt-BR nos demais", () => {
        expect(localeFromHtmlLang("pt-BR")).toBe("pt-BR");
        expect(localeFromHtmlLang("en")).toBe("en");
        expect(localeFromHtmlLang("de")).toBe("de");
        expect(localeFromHtmlLang("fr")).toBe("pt-BR");
        expect(localeFromHtmlLang("")).toBe("pt-BR");
    });
});

describe("pageMessages", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("segue o idioma declarado em <html lang>", () => {
        vi.stubGlobal("document", { documentElement: { lang: "de" } });

        expect(pageMessages()).toBe(getScriptMessages("de"));
    });

    it("usa o português quando o idioma não é reconhecido", () => {
        vi.stubGlobal("document", { documentElement: { lang: "" } });

        expect(pageMessages()).toBe(getScriptMessages(DEFAULT_LOCALE));
    });
});

describe("validadores com mensagens de outro idioma", () => {
    it("mantém o português como padrão", () => {
        expect(validateMessage("oi")).toBe("Escreva pelo menos 10 caracteres.");
    });

    it("usa o idioma informado, com os valores interpolados", () => {
        const en = getScriptMessages("en").validation;
        expect(validateMessage("oi", {}, en)).toBe("Write at least 10 characters.");
        expect(validateMessage("a".repeat(1001), {}, en)).toBe(
            "The message can be up to 1000 characters long.",
        );
    });

    it("validateContactForm repassa o idioma a todos os campos", () => {
        const de = getScriptMessages("de").validation;
        const errors = validateContactForm({ nome: "", email: "x", assunto: "", mensagem: "" }, de);
        expect(errors.nome).toBe(de.nameRequired);
        expect(errors.email).toBe(de.emailInvalid);
        expect(errors.assunto).toBe(de.subjectInvalid);
        expect(errors.mensagem).toBe(de.messageRequired);
    });
});
