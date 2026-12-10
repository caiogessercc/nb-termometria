/** Deve ser igual ao breakpoint de header.css (mobile-first). */
const DESKTOP_QUERY = "(min-width: 56.25em)";

/**
 * Comportamento do menu do header no celular.
 * O HTML (marca, botão e navegação) já vem pronto na página. Sem JavaScript o menu
 * fica sempre visível e o botão fica escondido (ver a classe "js" em header.css).
 * @example
 * new Header(document.querySelector('[data-js="header"]')).init();
 */
export class Header {
    #element;
    #toggle;
    #abort = null;

    /**
     * @param {HTMLElement} element O <header> com um botão .header__toggle.
     */
    constructor(element) {
        if (!(element instanceof HTMLElement)) {
            throw new TypeError("Header espera um elemento HTML.");
        }
        const toggle = element.querySelector(".header__toggle");
        if (!toggle) {
            throw new TypeError("Header precisa de um botão .header__toggle.");
        }
        this.#element = element;
        this.#toggle = toggle;
    }

    /** @returns {boolean} true se o menu do celular estiver aberto. */
    get isOpen() {
        return this.#toggle.getAttribute("aria-expanded") === "true";
    }

    /** Registra os eventos do menu. */
    init() {
        this.destroy();
        this.#abort = new AbortController();
        const { signal } = this.#abort;

        this.#toggle.addEventListener("click", () => this.#setOpen(!this.isOpen), { signal });
        this.#element.addEventListener("keydown", (event) => this.#closeOnEscape(event), {
            signal,
        });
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

    /** Remove os eventos e fecha o menu. */
    destroy() {
        this.#abort?.abort();
        this.#abort = null;
        this.#setOpen(false);
    }

    #setOpen(isOpen) {
        this.#toggle.setAttribute("aria-expanded", String(isOpen));
    }

    #closeOnEscape(event) {
        if (event.key === "Escape" && this.isOpen) {
            this.#setOpen(false);
            this.#toggle.focus();
        }
    }
}
