export const LOCALES = ["pt-BR", "en", "de"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "pt-BR";

export const PAGE_LOCALES: Readonly<Record<string, readonly Locale[]>> = {
    "/": LOCALES,
    "/sobre/": LOCALES,
    "/contato/": LOCALES,
    "/faq/": LOCALES,
    "/orcamento/": LOCALES,
    "/agendamento/": LOCALES,
};

export const SECTION_LOCALES: Readonly<Record<string, readonly Locale[]>> = {
    "/produtos/": LOCALES,
};

interface LocaleInfo {
    htmlLang: string;
    ogLocale: string;
    label: string;
}

export const LOCALE_INFO: Record<Locale, LocaleInfo> = {
    "pt-BR": { htmlLang: "pt-BR", ogLocale: "pt_BR", label: "Português" },
    en: { htmlLang: "en", ogLocale: "en_US", label: "English" },
    de: { htmlLang: "de", ogLocale: "de_DE", label: "Deutsch" },
};
