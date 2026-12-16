import type { OptionTexts } from "../../i18n/script-messages.ts";

export interface QuoteOption {
    readonly id: string;
    readonly label: string;
    readonly hint?: string;
}

export interface QuoteLimits {
    readonly otherMaxLength: number;
    readonly cityMaxLength: number;
    readonly companyMaxLength: number;
    readonly notesMaxLength: number;
    readonly maxUnits: number;
    readonly maxCapacity: number;
}

export interface QuoteRules extends QuoteLimits {
    readonly storageKey: string;
}

export const OTHER_OPTION = "outro";

export const REQUEST_TYPES = [
    { id: "instalacao-nova", label: "Instalação nova", hint: "Silo ou armazém sem termometria" },
    {
        id: "reposicao",
        label: "Reposição de cabos ou sensores",
        hint: "Sistema que já existe e precisa de peças",
    },
    { id: "manutencao", label: "Manutenção ou revisão", hint: "Sistema com defeito ou desgaste" },
    { id: OTHER_OPTION, label: "Outro" },
] as const satisfies readonly QuoteOption[];

export const UNIT_TYPES = [
    { id: "silo-metalico", label: "Silo metálico" },
    { id: "silo-concreto", label: "Silo de concreto" },
    { id: "armazem-graneleiro", label: "Armazém graneleiro" },
    { id: OTHER_OPTION, label: "Outro" },
] as const satisfies readonly QuoteOption[];

export const CAPACITY_UNITS = [
    { id: "t", label: "toneladas (t)" },
    { id: "m3", label: "metros cúbicos (m³)" },
] as const satisfies readonly QuoteOption[];

export const CONTACT_METHODS = [
    { id: "telefone", label: "Telefone" },
    { id: "email", label: "E-mail" },
] as const satisfies readonly QuoteOption[];

export const STATES = [
    "AC",
    "AL",
    "AP",
    "AM",
    "BA",
    "CE",
    "DF",
    "ES",
    "GO",
    "MA",
    "MT",
    "MS",
    "MG",
    "PA",
    "PB",
    "PR",
    "PE",
    "PI",
    "RJ",
    "RN",
    "RS",
    "RO",
    "RR",
    "SC",
    "SP",
    "SE",
    "TO",
] as const;

export const QUOTE_RULES: QuoteRules = {
    otherMaxLength: 120,
    cityMaxLength: 80,
    companyMaxLength: 100,
    notesMaxLength: 500,
    maxUnits: 99,
    maxCapacity: 1_000_000,
    storageKey: "nb-termometria:orcamentos",
};

export function localizeOptions(
    options: readonly QuoteOption[],
    texts: OptionTexts,
): QuoteOption[] {
    return options.map((option) => {
        const text = texts[option.id];
        if (text === undefined) {
            return option;
        }
        return text.hint === undefined
            ? { id: option.id, label: text.label }
            : { id: option.id, label: text.label, hint: text.hint };
    });
}
