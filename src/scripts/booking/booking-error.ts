import type { BookingErrors } from "./booking-validator.ts";

export interface BookingErrorMessages extends BookingErrors {
    form?: string;
}

export class BookingError extends Error {
    override readonly name = "BookingError";
    readonly errors: Readonly<BookingErrorMessages>;

    constructor(errors: BookingErrorMessages) {
        super("Dados de agendamento inválidos.");
        this.errors = Object.freeze({ ...errors });
    }
}
