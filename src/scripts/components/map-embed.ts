import { createElement } from "../utils/dom.ts";

const EMBED_URL = "https://www.google.com/maps";
const DEFAULT_ZOOM = 15;
const MIN_ZOOM = 1;
const MAX_ZOOM = 21;
const DEFAULT_HINT = "O mapa é fornecido pelo Google e só é carregado quando você pedir.";
const DEFAULT_BUTTON = "Carregar mapa";

export interface MapUrlOptions {
    readonly latitude: number;
    readonly longitude: number;
    readonly zoom?: number;
}

function toNumber(value: string | undefined): number {
    if (value === undefined || value.trim() === "") {
        return Number.NaN;
    }
    return Number(value);
}

export function buildMapUrl({ latitude, longitude, zoom = DEFAULT_ZOOM }: MapUrlOptions): string {
    if (!Number.isFinite(latitude) || Math.abs(latitude) > 90) {
        throw new TypeError("Latitude inválida.");
    }
    if (!Number.isFinite(longitude) || Math.abs(longitude) > 180) {
        throw new TypeError("Longitude inválida.");
    }
    if (!Number.isInteger(zoom) || zoom < MIN_ZOOM || zoom > MAX_ZOOM) {
        throw new TypeError(`O zoom deve ser um inteiro de ${MIN_ZOOM} a ${MAX_ZOOM}.`);
    }
    return `${EMBED_URL}?q=${latitude},${longitude}&z=${zoom}&output=embed`;
}

export class MapEmbed {
    readonly #element: HTMLElement;
    readonly #url: string;
    readonly #title: string;
    readonly #hint: string;
    readonly #buttonLabel: string;

    constructor(element: Element | null) {
        if (!(element instanceof HTMLElement)) {
            throw new TypeError("MapEmbed espera um elemento HTML.");
        }
        const {
            mapLatitude,
            mapLongitude,
            mapZoom,
            mapTitle = "Mapa",
            mapHint = DEFAULT_HINT,
            mapButton = DEFAULT_BUTTON,
        } = element.dataset;
        this.#url = buildMapUrl({
            latitude: toNumber(mapLatitude),
            longitude: toNumber(mapLongitude),
            zoom: mapZoom === undefined ? DEFAULT_ZOOM : toNumber(mapZoom),
        });
        this.#element = element;
        this.#title = mapTitle;
        this.#hint = mapHint;
        this.#buttonLabel = mapButton;
    }

    init(): void {
        this.#element.replaceChildren(this.#createPanel());
    }

    #createPanel(): HTMLElement {
        const hint = createElement("p", {
            className: "map__hint",
            text: this.#hint,
        });
        const button = createElement("button", {
            className: "map__load button button--primary",
            text: this.#buttonLabel,
            attrs: { type: "button" },
        });
        button.addEventListener(
            "click",
            () => {
                this.#load();
            },
            { once: true },
        );
        return createElement("div", {
            className: "map__panel",
            children: [hint, button],
        });
    }

    #load(): void {
        const frame = createElement("iframe", {
            attrs: {
                src: this.#url,
                title: this.#title,
                referrerpolicy: "no-referrer-when-downgrade",
            },
        });
        this.#element.replaceChildren(frame);
        frame.focus();
    }
}
