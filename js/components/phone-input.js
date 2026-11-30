import { extractDigits, formatPhone, validatePhone } from "../utils/phone.js";

const DELETE_BACKWARD = "deleteContentBackward";

/**
 * @param {string} value
 * @returns {boolean}
 */
function hasPlus(value) {
    return value.trimStart().startsWith("+");
}

/**
 * Índice do n-ésimo dígito (base 1) dentro do texto, ou -1.
 * @param {string} value
 * @param {number} position
 * @returns {number}
 */
function indexOfDigit(value, position) {
    let count = 0;
    for (let index = 0; index < value.length; index++) {
        if (/\d/.test(value[index])) {
            count++;
            if (count === position) {
                return index;
            }
        }
    }
    return -1;
}

/**
 * Posição do cursor logo após o n-ésimo dígito do texto formatado.
 * @param {string} formatted
 * @param {number} digitCount
 * @returns {number}
 */
function caretIndex(formatted, digitCount) {
    if (digitCount <= 0) {
        return formatted.startsWith("+") ? 1 : 0;
    }
    const index = indexOfDigit(formatted, digitCount);
    return index === -1 ? formatted.length : index + 1;
}

/**
 * Máscara de telefone para um <input>: formata enquanto digita, cola ou
 * usa o autocomplete, preserva a posição do cursor e mantém a validade
 * nativa (setCustomValidity) alinhada com validatePhone.
 */
export class PhoneMask {
    #input;
    #previous = "";

    /** @param {HTMLInputElement} input */
    constructor(input) {
        this.#input = input;
    }

    init() {
        this.#input.addEventListener("input", (event) =>
            this.#apply(event.inputType),
        );
        this.#input.addEventListener("change", () => this.#apply());
        this.#apply();
    }

    /**
     * Backspace sobre um caractere de formatação ("-", ")", " ") não
     * mudaria nada após reformatar. Detecta o caso para apagar o dígito
     * anterior em vez de ficar "travado".
     * @param {string} value
     * @param {string} inputType
     * @returns {boolean}
     */
    #deletedOnlyFormatting(value, inputType) {
        return (
            inputType === DELETE_BACKWARD &&
            this.#previous.length - value.length === 1 &&
            extractDigits(value) === extractDigits(this.#previous) &&
            hasPlus(value) === hasPlus(this.#previous)
        );
    }

    /** @param {string} [inputType] */
    #apply(inputType = "") {
        const input = this.#input;
        let value = input.value;
        let digitsBefore = extractDigits(
            value.slice(0, input.selectionStart ?? value.length),
        ).length;

        if (this.#deletedOnlyFormatting(value, inputType) && digitsBefore > 0) {
            const index = indexOfDigit(value, digitsBefore);
            value = value.slice(0, index) + value.slice(index + 1);
            digitsBefore--;
        }

        const formatted = formatPhone(value);
        if (formatted !== input.value) {
            input.value = formatted;
        }
        this.#previous = formatted;
        input.setCustomValidity(
            validatePhone(formatted, { required: input.required }),
        );

        if (document.activeElement === input) {
            const caret = caretIndex(formatted, digitsBefore);
            input.setSelectionRange(caret, caret);
        }
    }
}

/**
 * Ativa a máscara em todos os campos marcados com data-js="phone".
 * @param {ParentNode} [root]
 */
export function initPhoneInputs(root = document) {
    root.querySelectorAll('[data-js="phone"]').forEach((input) =>
        new PhoneMask(input).init(),
    );
}
