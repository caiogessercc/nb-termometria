import { DEFAULT_LOCALE, ENABLED_LOCALES, LOCALES, type Locale } from "./locales.ts";

export interface AlternatePath {
    locale: Locale;
    path: string;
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

export function alternatePaths(
    path: string,
    enabled: readonly Locale[] = ENABLED_LOCALES,
): AlternatePath[] {
    return enabled.map((locale) => ({ locale, path: localizePath(path, locale) }));
}
