import { DEFAULT_LOCALE, LOCALES, PAGE_LOCALES, SECTION_LOCALES, type Locale } from "./locales.ts";

export interface AlternatePath {
    locale: Locale;
    path: string;
}

export interface StaticPath {
    params: { lang: string | undefined };
    props: { locale: Locale };
}

export function isLocale(value: unknown): value is Locale {
    return LOCALES.some((locale) => locale === value);
}

export function localeFromPath(pathname: string): Locale {
    const [first] = pathname.split("/").filter(Boolean);
    return isLocale(first) && first !== DEFAULT_LOCALE ? first : DEFAULT_LOCALE;
}

export function stripLocale(pathname: string): string {
    const locale = localeFromPath(pathname);
    if (locale === DEFAULT_LOCALE) {
        return pathname;
    }
    const rest = pathname.slice(`/${locale}`.length);
    return rest === "" ? "/" : rest;
}

export function localizePath(path: string, locale: Locale): string {
    const base = stripLocale(path);
    return locale === DEFAULT_LOCALE ? base : `/${locale}${base}`;
}

export function localesFor(
    path: string,
    pages: Readonly<Record<string, readonly Locale[]>> = PAGE_LOCALES,
    sections: Readonly<Record<string, readonly Locale[]>> = SECTION_LOCALES,
): readonly Locale[] {
    const base = stripLocale(path);
    const exact = pages[base];
    if (exact !== undefined) {
        return exact;
    }
    const prefix = Object.keys(sections).find((section) => base.startsWith(section));
    return (prefix === undefined ? undefined : sections[prefix]) ?? [DEFAULT_LOCALE];
}

export function localizeLink(
    path: string,
    locale: Locale,
    available: readonly Locale[] = localesFor(path),
): string {
    return available.includes(locale) ? localizePath(path, locale) : stripLocale(path);
}

export function alternatePaths(
    path: string,
    available: readonly Locale[] = localesFor(path),
): AlternatePath[] {
    return available.map((locale) => ({ locale, path: localizePath(path, locale) }));
}

export function staticPathsFor(
    path: string,
    available: readonly Locale[] = localesFor(path),
): StaticPath[] {
    return available.map((locale) => ({
        params: { lang: locale === DEFAULT_LOCALE ? undefined : locale },
        props: { locale },
    }));
}
