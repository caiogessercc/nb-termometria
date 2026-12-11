const DESKTOP_QUERY = "(min-width: 56.25em)";

/**
 * Comportamento do menu do header no celular.
 * O HTML (marca, botão e navegação) já vem pronto na página. Sem JavaScript o menu
 * fica sempre visível e o botão fica escondido.
 * @example
 * new Header(document.querySelector('[data-js="header"]')).init();
 */
export class Header {
    readonly #element: HTMLElement;
    readonly #toggle: HTMLElement;
    #abort: AbortController | null = null;

    constructor(element: Element | null) {
        if (!(element instanceof HTMLElement)) {
            throw new TypeError("Header espera um elemento HTML.");
        }
        const toggle = element.querySelector<HTMLElement>(".header__toggle");
        if (!toggle) {
            throw new TypeError("Header precisa de um botão .header__toggle.");
        }
        this.#element = element;
        this.#toggle = toggle;
    }

    get isOpen(): boolean {
        return this.#toggle.getAttribute("aria-expanded") === "true";
    }

    init(): void {
        this.destroy();
        this.#abort = new AbortController();
        const { signal } = this.#abort;

        this.#toggle.addEventListener(
            "click",
            () => {
                this.#setOpen(!this.isOpen);
            },
            { signal },
        );
        this.#element.addEventListener(
            "keydown",
            (event) => {
                this.#closeOnEscape(event);
            },
            { signal },
        );
        window.matchMedia(DESKTOP_QUERY).addEventListener(
            "change",
            (event) => {
                if (event.matches) {
                    this.#setOpen(false);
                }
            },
            { signal },
        );
    }

    destroy(): void {
        this.#abort?.abort();
        this.#abort = null;
        this.#setOpen(false);
    }

    #setOpen(isOpen: boolean): void {
        this.#toggle.setAttribute("aria-expanded", String(isOpen));
    }

    #closeOnEscape(event: KeyboardEvent): void {
        if (event.key === "Escape" && this.isOpen) {
            this.#setOpen(false);
            this.#toggle.focus();
        }
    }
}
