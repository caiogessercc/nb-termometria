import { pageMessages } from "../utils/locale.ts";
import { extractDigits, formatPhone, validatePhone } from "../utils/phone.ts";

const DELETE_BACKWARD = "deleteContentBackward";

function hasPlus(value: string): boolean {
    return value.trimStart().startsWith("+");
}

function indexOfDigit(value: string, position: number): number {
    let count = 0;
    for (let index = 0; index < value.length; index++) {
        if (/\d/.test(value.charAt(index))) {
            count++;
            if (count === position) {
                return index;
            }
        }
    }
    return -1;
}

function caretIndex(formatted: string, digitCount: number): number {
    if (digitCount <= 0) {
        return formatted.startsWith("+") ? 1 : 0;
    }
    const index = indexOfDigit(formatted, digitCount);
    return index === -1 ? formatted.length : index + 1;
}

export class PhoneMask {
    readonly #input: HTMLInputElement;
    #previous = "";

    constructor(input: HTMLInputElement) {
        this.#input = input;
    }

    init(): void {
        this.#input.addEventListener("input", (event) => {
            this.#apply(event instanceof InputEvent ? event.inputType : "");
        });
        this.#input.addEventListener("change", () => {
            this.#apply();
        });
        this.#apply();
    }

    #deletedOnlyFormatting(value: string, inputType: string): boolean {
        return (
            inputType === DELETE_BACKWARD &&
            this.#previous.length - value.length === 1 &&
            extractDigits(value) === extractDigits(this.#previous) &&
            hasPlus(value) === hasPlus(this.#previous)
        );
    }

    #apply(inputType = ""): void {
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
            validatePhone(formatted, {
                required: input.required,
                messages: pageMessages().validation,
            }),
        );

        if (document.activeElement === input) {
            const caret = caretIndex(formatted, digitsBefore);
            input.setSelectionRange(caret, caret);
        }
    }
}

export function initPhoneInputs(root: ParentNode = document): void {
    for (const element of root.querySelectorAll('[data-js="phone"]')) {
        if (element instanceof HTMLInputElement) {
            new PhoneMask(element).init();
        }
    }
}
