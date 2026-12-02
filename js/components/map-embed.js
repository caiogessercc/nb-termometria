import { createElement } from "../utils/dom.js";

const EMBED_URL = "https://www.google.com/maps";
const DEFAULT_ZOOM = 15;
const MIN_ZOOM = 1;
const MAX_ZOOM = 21;

/**
 * Converte o valor de um data-attribute em número.
 * Texto vazio ou ausente vira NaN, para ser rejeitado na validação.
 * @param {string|undefined} value
 * @returns {number}
 */
function toNumber(value) {
    if (value === undefined || value.trim() === "") {
        return Number.NaN;
    }
    return Number(value);
}

/**
 * Monta a URL do mapa incorporado do Google Maps.
 * @param {{ latitude: number, longitude: number, zoom?: number }} options
 * @returns {string}
 * @throws {TypeError} Se as coordenadas ou o zoom forem inválidos.
 */
export function buildMapUrl({ latitude, longitude, zoom = DEFAULT_ZOOM }) {
    if (!Number.isFinite(latitude) || Math.abs(latitude) > 90) {
        throw new TypeError("Latitude inválida.");
    }
    if (!Number.isFinite(longitude) || Math.abs(longitude) > 180) {
        throw new TypeError("Longitude inválida.");
    }
    if (!Number.isInteger(zoom) || zoom < MIN_ZOOM || zoom > MAX_ZOOM) {
        throw new TypeError(
            `O zoom deve ser um inteiro de ${MIN_ZOOM} a ${MAX_ZOOM}.`,
        );
    }
    return `${EMBED_URL}?q=${latitude},${longitude}&z=${zoom}&output=embed`;
}

/**
 * Mapa incorporado carregado sob demanda: o iframe do Google só é criado
 * quando a pessoa clica no botão, o que evita baixar scripts de terceiros
 * logo na abertura da página.
 */
export class MapEmbed {
    #element;
    #url;
    #title;

    /**
     * @param {HTMLElement} element Contêiner com data-map-latitude,
     * data-map-longitude, data-map-zoom (opcional) e data-map-title.
     */
    constructor(element) {
        if (!(element instanceof HTMLElement)) {
            throw new TypeError("MapEmbed espera um elemento HTML.");
        }
        const {
            mapLatitude,
            mapLongitude,
            mapZoom,
            mapTitle = "Mapa",
        } = element.dataset;
        this.#url = buildMapUrl({
            latitude: toNumber(mapLatitude),
            longitude: toNumber(mapLongitude),
            zoom: mapZoom === undefined ? DEFAULT_ZOOM : toNumber(mapZoom),
        });
        this.#element = element;
        this.#title = mapTitle;
    }

    init() {
        this.#element.replaceChildren(this.#createPanel());
    }

    #createPanel() {
        const hint = createElement("p", {
            className: "map__hint",
            text: "O mapa é fornecido pelo Google e só é carregado quando você pedir.",
        });
        const button = createElement("button", {
            className: "map__load button button--primary",
            text: "Carregar mapa",
            attrs: { type: "button" },
        });
        button.addEventListener("click", () => this.#load(), { once: true });
        return createElement("div", {
            className: "map__panel",
            children: [hint, button],
        });
    }

    #load() {
        const frame = createElement("iframe", {
            attrs: {
                src: this.#url,
                title: this.#title,
                width: "100%",
                height: "100%",
                referrerpolicy: "no-referrer-when-downgrade",
            },
        });
        this.#element.replaceChildren(frame);
        frame.focus();
    }
}
