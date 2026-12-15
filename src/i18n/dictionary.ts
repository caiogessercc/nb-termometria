import type { PageKey } from "../data/navigation.ts";
import type { Locale } from "./locales.ts";
import { de } from "./ui/de.ts";
import { en } from "./ui/en.ts";
import { ptBR } from "./ui/pt-BR.ts";

export interface Dictionary {
    layout: {
        skipLink: string;
        ogSiteName: string;
        ogImageAlt: string;
    };
    header: {
        brandAlt: string;
        menu: string;
        navLabel: string;
    };
    nav: Record<PageKey, string>;
    footer: {
        aboutTitle: string;
        aboutText: string;
        officialSite: string;
        opensInNewTab: string;
        navTitle: string;
        navLabel: string;
        contactTitle: string;
        sales: string;
        office: string;
        email: string;
        projectTitle: string;
        repository: string;
        team: string;
        teamProfile: string;
        legalCopyright: string;
        legalBrand: string;
        legalCode: string;
        legalUse: string;
    };
}

const DICTIONARIES: Record<Locale, Dictionary> = { "pt-BR": ptBR, en, de };

export function getDictionary(locale: Locale): Dictionary {
    return DICTIONARIES[locale];
}
