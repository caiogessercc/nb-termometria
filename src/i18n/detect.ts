import { DEFAULT_LOCALE, type Locale } from "./locales.ts";
import { localesFor, localizePath } from "./routing.ts";

function baseLanguage(tag: string): string {
    return tag.toLowerCase().split("-")[0] ?? "";
}

export function pickLocale(preferred: readonly string[], available: readonly Locale[]): Locale {
    for (const tag of preferred) {
        const base = baseLanguage(tag);
        if (base === "pt") {
            return DEFAULT_LOCALE;
        }
        const match = available.find((locale) => locale.toLowerCase() === base);
        if (match) {
            return match;
        }
    }
    return DEFAULT_LOCALE;
}

export function redirectTarget(
    pathname: string,
    preferred: readonly string[],
    available: readonly Locale[] = localesFor("/"),
): string | undefined {
    if (pathname !== "/") {
        return undefined;
    }
    const locale = pickLocale(preferred, available);
    return locale === DEFAULT_LOCALE ? undefined : localizePath("/", locale);
}
