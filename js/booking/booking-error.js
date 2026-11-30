/** Erro de agendamento com a mensagem de cada campo. */
export class BookingError extends Error {
    /** @param {Record<string, string>} errors */
    constructor(errors) {
        super("Dados de agendamento inválidos.");
        this.name = "BookingError";
        this.errors = Object.freeze({ ...errors });
    }
}
