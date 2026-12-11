const EDGE_TOLERANCE = 1;

export interface ScrollMetrics {
    readonly scrollLeft: number;
    readonly scrollWidth: number;
    readonly clientWidth: number;
}

export interface ScrollEdges {
    readonly atStart: boolean;
    readonly atEnd: boolean;
}

export function getScrollEdges({
    scrollLeft,
    scrollWidth,
    clientWidth,
}: ScrollMetrics): ScrollEdges {
    return {
        atStart: scrollLeft <= EDGE_TOLERANCE,
        atEnd: scrollLeft >= scrollWidth - clientWidth - EDGE_TOLERANCE,
    };
}

/**
 * @param viewWidth Largura visível.
 * @param step Distância entre o início de dois slides (largura + espaço).
 */
export function getPageSize(viewWidth: number, step: number): number {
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
    readonly #track: HTMLElement;
    readonly #prev: HTMLButtonElement;
    readonly #next: HTMLButtonElement;
    #abort: AbortController | null = null;
    #frame = 0;

    constructor(element: Element | null) {
        if (!(element instanceof HTMLElement)) {
            throw new TypeError("Carousel espera um elemento HTML.");
        }
        const track = element.querySelector<HTMLElement>('[data-js="carousel-track"]');
        const prev = element.querySelector<HTMLButtonElement>('[data-js="carousel-prev"]');
        const next = element.querySelector<HTMLButtonElement>('[data-js="carousel-next"]');
        if (!track || !prev || !next) {
            throw new TypeError("Carousel precisa do trilho e dos botões anterior e próximo.");
        }
        this.#track = track;
        this.#prev = prev;
        this.#next = next;
    }

    init(): void {
        this.destroy();
        this.#abort = new AbortController();
        const { signal } = this.#abort;

        this.#prev.hidden = false;
        this.#next.hidden = false;
        this.#prev.addEventListener(
            "click",
            () => {
                this.#scroll(-1);
            },
            { signal },
        );
        this.#next.addEventListener(
            "click",
            () => {
                this.#scroll(1);
            },
            { signal },
        );
        this.#track.addEventListener(
            "scroll",
            () => {
                this.#scheduleUpdate();
            },
            { signal, passive: true },
        );
        window.addEventListener(
            "resize",
            () => {
                this.#scheduleUpdate();
            },
            { signal },
        );
        this.#update();
    }

    destroy(): void {
        this.#abort?.abort();
        this.#abort = null;
        cancelAnimationFrame(this.#frame);
    }

    #scroll(direction: -1 | 1): void {
        this.#track.scrollBy({ left: direction * this.#pageSize() });
    }

    #pageSize(): number {
        const first = this.#track.children.item(0);
        const second = this.#track.children.item(1);
        if (!(first instanceof HTMLElement)) {
            return 0;
        }
        const step =
            second instanceof HTMLElement
                ? second.offsetLeft - first.offsetLeft
                : first.offsetWidth;
        return getPageSize(this.#track.clientWidth, step);
    }

    #scheduleUpdate(): void {
        cancelAnimationFrame(this.#frame);
        this.#frame = requestAnimationFrame(() => {
            this.#update();
        });
    }

    #update(): void {
        const { atStart, atEnd } = getScrollEdges(this.#track);
        this.#setDisabled(this.#prev, atStart, this.#next);
        this.#setDisabled(this.#next, atEnd, this.#prev);
    }

    #setDisabled(button: HTMLButtonElement, disabled: boolean, other: HTMLButtonElement): void {
        if (disabled && document.activeElement === button && !other.disabled) {
            other.focus();
        }
        button.disabled = disabled;
    }
}
