import type { BookingErrors } from "./booking-validator.ts";

export class BookingError extends Error {
    override readonly name = "BookingError";
    readonly errors: Readonly<BookingErrors>;

    constructor(errors: BookingErrors) {
        super("Dados de agendamento inválidos.");
        this.errors = Object.freeze({ ...errors });
    }
}
