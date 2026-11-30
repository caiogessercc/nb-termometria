const EDGE_TOLERANCE = 1;

/**
 * Diz se o trilho está no começo ou no fim da rolagem.
 * @param {{ scrollLeft: number, scrollWidth: number, clientWidth: number }} metrics
 * @returns {{ atStart: boolean, atEnd: boolean }}
 */
export function getScrollEdges({ scrollLeft, scrollWidth, clientWidth }) {
    return {
        atStart: scrollLeft <= EDGE_TOLERANCE,
        atEnd: scrollLeft >= scrollWidth - clientWidth - EDGE_TOLERANCE,
    };
}

/**
 * Quanto rolar a cada clique: a largura dos slides que cabem na tela.
 * @param {number} viewWidth Largura visível do trilho.
 * @param {number} step Distância entre o início de dois slides (largura + espaço).
 * @returns {number}
 */
export function getPageSize(viewWidth, step) {
    if (!(step > 0)) {
        return viewWidth;
    }
    return Math.max(1, Math.round(viewWidth / step)) * step;
}

/**
 * Carrossel de rolagem: os botões anterior/próximo rolam o trilho e ficam
 * desabilitados nas pontas. O arraste, o snap e a animação são do CSS.
 * Sem JS, os botões ficam escondidos (atributo hidden) e o trilho continua rolável.
 * @example
 * new Carousel(document.querySelector('[data-js="carousel"]')).init();
 */
export class Carousel {
    #track;
    #prev;
    #next;
    #abort = null;
    #frame = 0;

    /**
     * @param {HTMLElement} element Contêiner com data-js="carousel-track", "carousel-prev" e "carousel-next".
     */
    constructor(element) {
        if (!(element instanceof HTMLElement)) {
            throw new TypeError("Carousel espera um elemento HTML.");
        }
        const track = element.querySelector('[data-js="carousel-track"]');
        const prev = element.querySelector('[data-js="carousel-prev"]');
        const next = element.querySelector('[data-js="carousel-next"]');
        if (!track || !prev || !next) {
            throw new TypeError(
                "Carousel precisa do trilho e dos botões anterior e próximo.",
            );
        }
        this.#track = track;
        this.#prev = prev;
        this.#next = next;
    }

    /** Mostra os botões e registra os eventos. */
    init() {
        this.destroy();
        this.#abort = new AbortController();
        const { signal } = this.#abort;

        this.#prev.hidden = false;
        this.#next.hidden = false;
        this.#prev.addEventListener("click", () => this.#scroll(-1), {
            signal,
        });
        this.#next.addEventListener("click", () => this.#scroll(1), {
            signal,
        });
        this.#track.addEventListener("scroll", () => this.#scheduleUpdate(), {
            signal,
            passive: true,
        });
        window.addEventListener("resize", () => this.#scheduleUpdate(), {
            signal,
        });
        this.#update();
    }

    /** Remove os eventos. */
    destroy() {
        this.#abort?.abort();
        this.#abort = null;
        cancelAnimationFrame(this.#frame);
    }

    #scroll(direction) {
        this.#track.scrollBy({ left: direction * this.#pageSize() });
    }

    #pageSize() {
        const [first, second] = this.#track.children;
        if (!first) {
            return 0;
        }
        const step = second
            ? second.offsetLeft - first.offsetLeft
            : first.offsetWidth;
        return getPageSize(this.#track.clientWidth, step);
    }

    #scheduleUpdate() {
        cancelAnimationFrame(this.#frame);
        this.#frame = requestAnimationFrame(() => this.#update());
    }

    #update() {
        const { atStart, atEnd } = getScrollEdges(this.#track);
        this.#setDisabled(this.#prev, atStart, this.#next);
        this.#setDisabled(this.#next, atEnd, this.#prev);
    }

    /** Um botão desabilitado perde o foco; passa o foco ao outro, se der. */
    #setDisabled(button, disabled, other) {
        if (disabled && document.activeElement === button && !other.disabled) {
            other.focus();
        }
        button.disabled = disabled;
    }
}
