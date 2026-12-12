import { OTHER_OPTION } from "../config/quote.ts";
import { Quote } from "./quote.ts";
import { QuoteError } from "./quote-error.ts";
import { parseDecimal } from "./quote-validator.ts";
import type { QuoteInput, QuoteValidator } from "./quote-validator.ts";

export interface QuoteStore {
    findAll(): Promise<Quote[]>;
    findById(id: string): Promise<Quote | null>;
    add(quote: Quote): Promise<boolean>;
    remove(id: string): Promise<boolean>;
}

export interface QuoteServiceOptions {
    readonly repository: QuoteStore;
    readonly validator: QuoteValidator;
}

type NewQuoteFields = Parameters<typeof Quote.create>[0];

function trim(value: string | undefined): string {
    return (value ?? "").trim();
}

export function normalizeQuoteInput(data: QuoteInput): NewQuoteFields {
    const requestType = trim(data.requestType);
    const unitType = trim(data.unitType);
    const capacityValue = parseDecimal(trim(data.capacityValue));
    return {
        requestType,
        requestTypeOther: requestType === OTHER_OPTION ? trim(data.requestTypeOther) : "",
        productSlugs: [...new Set(data.productSlugs ?? [])],
        unitType,
        unitTypeOther: unitType === OTHER_OPTION ? trim(data.unitTypeOther) : "",
        unitCount: Number(trim(data.unitCount)),
        capacityValue,
        capacityUnit: capacityValue === null ? "" : trim(data.capacityUnit),
        city: trim(data.city),
        state: trim(data.state),
        name: trim(data.name),
        company: trim(data.company),
        phone: trim(data.phone),
        email: trim(data.email).toLowerCase(),
        contactMethod: trim(data.contactMethod),
        notes: trim(data.notes),
    };
}

/** Caso de uso do orçamento: valida, cria, salva, lista e remove. */
export class QuoteService {
    readonly #repository: QuoteStore;
    readonly #validator: QuoteValidator;

    constructor({ repository, validator }: QuoteServiceOptions) {
        this.#repository = repository;
        this.#validator = validator;
    }

    /**
     * Valida e salva um orçamento novo.
     * @param data dados do formulário
     * @param now instante de criação
     * @throws QuoteError com a mensagem de cada campo inválido, ou "form" se não conseguir salvar
     */
    async submit(data: QuoteInput, now = new Date()): Promise<Quote> {
        const errors = this.#validator.validate(data);
        if (Object.keys(errors).length > 0) {
            throw new QuoteError(errors);
        }
        const quote = Quote.create(normalizeQuoteInput(data), now);
        if (!(await this.#repository.add(quote))) {
            throw new QuoteError({ form: "Não foi possível salvar o orçamento neste navegador." });
        }
        return quote;
    }

    list(): Promise<Quote[]> {
        return this.#repository.findAll();
    }

    find(id: string): Promise<Quote | null> {
        return this.#repository.findById(id);
    }

    remove(id: string): Promise<boolean> {
        return this.#repository.remove(id);
    }
}
