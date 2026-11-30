import { parseDateKey } from "./date-utils.js";
import {
    isEmpty,
    validateEmail,
    validateName,
    validateNotes,
    validatePhone,
} from "./field-rules.js";

const DATE_MESSAGES = Object.freeze({
    "too-soon": "Escolha uma data a partir de amanhã.",
    "closed-day": "Atendemos apenas de segunda a sexta.",
});

function validateDate(value, schedule, now) {
    if (isEmpty(value)) {
        return "Escolha uma data.";
    }
    const date = parseDateKey(value);
    if (!date) {
        return "Data inválida.";
    }
    const problem = schedule.getDateProblem(date, now);
    if (problem === "too-far") {
        return `Agendamos com até ${schedule.maxDaysAhead} dias de antecedência.`;
    }
    return problem ? DATE_MESSAGES[problem] : "";
}

/** Valida os dados do formulário. Cada campo tem uma regra; para criar outro, basta incluir aqui. */
export class BookingValidator {
    #rules;

    /**
     * @param {{ schedule: import("./schedule.js").Schedule,
     *           serviceTypes: ReadonlyArray<{id: string}>, notesMaxLength: number }} options
     */
    constructor({ schedule, serviceTypes, notesMaxLength }) {
        const serviceIds = serviceTypes.map(({ id }) => id);
        this.#rules = Object.freeze({
            name: validateName,
            email: validateEmail,
            phone: validatePhone,
            serviceId: (value) =>
                serviceIds.includes(value) ? "" : "Escolha o tipo de serviço.",
            date: (value, now) => validateDate(value, schedule, now),
            time: (value) => (isEmpty(value) ? "Escolha um horário." : ""),
            notes: (value) => validateNotes(value, notesMaxLength),
        });
    }

    /** Nomes dos campos, na ordem em que aparecem no formulário. */
    get fields() {
        return Object.keys(this.#rules);
    }

    /** @returns {string} Mensagem de erro, ou "" se o valor for válido. */
    validateField(field, value, now = new Date()) {
        return Object.hasOwn(this.#rules, field)
            ? this.#rules[field](value, now)
            : "";
    }

    /** @returns {Record<string, string>} Só os campos com erro. */
    validate(data, now = new Date()) {
        const errors = {};
        for (const field of this.fields) {
            const message = this.validateField(field, data[field], now);
            if (message) {
                errors[field] = message;
            }
        }
        return errors;
    }
}
