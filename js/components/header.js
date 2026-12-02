import { createElement } from "../utils/dom.js";
import { normalizePath } from "../utils/paths.js";

/** Deve ser igual ao breakpoint de header.css (mobile-first). */
const DESKTOP_QUERY = "(min-width: 56.25em)";
const MENU_ID = "header-menu";

const LOGO_WIDTH = 450;
const LOGO_HEIGHT = 109;

/**
 * Header padrão do site: marca, menu e botão de menu no celular.
 * O JS só marca a página atual com aria-current; o CSS muda a aparência.
 * @example
 * const header = new Header(document.querySelector('[data-js="header"]'), {
 *     brandName: "NB Termometria", logoSrc: "/img/logo/logo-header.webp",
 *     items: NAV_ITEMS, currentPath: window.location.pathname,
 * });
 * header.init();
 */
export class Header {
    #element;
    #brandName;
    #logoSrc;
    #items;
    #currentPath;
    #toggle = null;
    #abort = null;

    /**
     * @param {HTMLElement} element Contêiner vazio (<header>).
     * @param {{ brandName: string, logoSrc?: string|null, items: Array<{label: string, href: string}>, currentPath?: string }} options
     * logoSrc: imagem da marca; sem ela, o header mostra o nome em texto.
     */
    constructor(
        element,
        { brandName, logoSrc = null, items, currentPath = "/" },
    ) {
        if (!(element instanceof HTMLElement)) {
            throw new TypeError("Header espera um elemento HTML.");
        }
        if (!Array.isArray(items) || items.length === 0) {
            throw new TypeError(
                "Header precisa de ao menos um item de navegação.",
            );
        }
        this.#element = element;
        this.#brandName = brandName;
        this.#logoSrc = logoSrc;
        this.#items = items;
        this.#currentPath = normalizePath(currentPath);
    }

    /** @returns {boolean} true se o menu do celular estiver aberto. */
    get isOpen() {
        return this.#toggle?.getAttribute("aria-expanded") === "true";
    }

    /** Monta o DOM e registra os eventos. */
    init() {
        this.destroy();
        this.#abort = new AbortController();
        const { signal } = this.#abort;

        this.#toggle = this.#createToggle();
        const inner = createElement("div", {
            className: "header__inner container",
            children: [this.#createBrand(), this.#toggle, this.#createNav()],
        });
        this.#element.replaceChildren(inner);

        this.#toggle.addEventListener(
            "click",
            () => this.#setOpen(!this.isOpen),
            { signal },
        );
        this.#element.addEventListener(
            "keydown",
            (event) => this.#closeOnEscape(event),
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

    /** Remove os eventos e o conteúdo criado. */
    destroy() {
        this.#abort?.abort();
        this.#abort = null;
        this.#toggle = null;
        this.#element.replaceChildren();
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

    #createBrand() {
        const attrs = { href: "/" };
        if (!this.#logoSrc) {
            return createElement("a", {
                className: "header__brand",
                text: this.#brandName,
                attrs,
            });
        }
        const logo = createElement("img", {
            className: "header__logo",
            attrs: {
                src: this.#logoSrc,
                alt: this.#brandName,
                width: String(LOGO_WIDTH),
                height: String(LOGO_HEIGHT),
                decoding: "async",
            },
        });
        return createElement("a", {
            className: "header__brand",
            attrs,
            children: [logo],
        });
    }

    #createToggle() {
        return createElement("button", {
            className: "header__toggle",
            text: "Menu",
            attrs: {
                type: "button",
                "aria-expanded": "false",
                "aria-controls": MENU_ID,
            },
        });
    }

    #createNav() {
        const items = this.#items.map((item) => this.#createItem(item));
        const list = createElement("ul", {
            className: "header__list",
            attrs: { role: "list" },
            children: items,
        });
        return createElement("nav", {
            className: "header__nav",
            attrs: { id: MENU_ID, "aria-label": "Principal" },
            children: [list],
        });
    }

    #createItem({ label, href }) {
        const link = createElement("a", {
            className: "header__link",
            text: label,
            attrs: { href },
        });
        if (normalizePath(href) === this.#currentPath) {
            link.setAttribute("aria-current", "page");
        }
        return createElement("li", { children: [link] });
    }
}
