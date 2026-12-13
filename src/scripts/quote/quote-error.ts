import type { QuoteErrors } from "./quote-validator.ts";

export interface QuoteErrorMessages extends QuoteErrors {
    form?: string;
}

export class QuoteError extends Error {
    override readonly name = "QuoteError";
    readonly errors: Readonly<QuoteErrorMessages>;

    constructor(errors: QuoteErrorMessages) {
        super("Dados de orçamento inválidos.");
        this.errors = Object.freeze({ ...errors });
    }
}
