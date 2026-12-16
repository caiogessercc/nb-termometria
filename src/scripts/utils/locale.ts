import { DEFAULT_LOCALE, LOCALES, LOCALE_INFO } from "../../i18n/locales.ts";
import type { Locale } from "../../i18n/locales.ts";
import { getScriptMessages } from "../../i18n/script-messages.ts";
import type { ScriptMessages } from "../../i18n/script-messages.ts";

export function localeFromHtmlLang(htmlLang: string): Locale {
    return LOCALES.find((locale) => LOCALE_INFO[locale].htmlLang === htmlLang) ?? DEFAULT_LOCALE;
}

export function pageMessages(): ScriptMessages {
    return getScriptMessages(localeFromHtmlLang(document.documentElement.lang));
}
