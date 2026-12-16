import { createElement } from "../utils/dom.ts";

const EMBED_URL = "https://www.youtube-nocookie.com/embed/";
const POSTER_URL = "https://i.ytimg.com/vi/";

export class VideoEmbed {
    readonly #element: HTMLElement;
    readonly #videoId: string;
    readonly #title: string;
    readonly #playLabel: string;

    constructor(element: Element | null) {
        if (!(element instanceof HTMLElement)) {
            throw new TypeError("VideoEmbed espera um elemento HTML.");
        }
        const {
            videoId,
            videoTitle = "Vídeo",
            videoPlayLabel = "Reproduzir vídeo",
        } = element.dataset;
        if (!videoId) {
            throw new TypeError("VideoEmbed precisa de data-video-id.");
        }
        this.#element = element;
        this.#videoId = videoId;
        this.#title = videoTitle;
        this.#playLabel = videoPlayLabel;
    }

    init(): void {
        this.#element.replaceChildren(this.#createPlayButton());
    }

    #createPlayButton(): HTMLButtonElement {
        const poster = createElement("img", {
            className: "video__poster",
            attrs: {
                src: `${POSTER_URL}${this.#videoId}/hqdefault.jpg`,
                alt: "",
                decoding: "async",
            },
        });
        const icon = createElement("span", {
            className: "video__icon",
            attrs: { "aria-hidden": "true" },
        });
        const button = createElement("button", {
            className: "video__play",
            attrs: {
                type: "button",
                "aria-label": `${this.#playLabel}: ${this.#title}`,
            },
            children: [poster, icon],
        });
        button.addEventListener(
            "click",
            () => {
                this.#play();
            },
            { once: true },
        );
        return button;
    }

    #play(): void {
        const frame = createElement("iframe", {
            className: "video__frame",
            attrs: {
                src: `${EMBED_URL}${this.#videoId}?autoplay=1&rel=0`,
                title: this.#title,
                allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
                referrerpolicy: "strict-origin-when-cross-origin",
            },
        });
        this.#element.replaceChildren(frame);
        frame.focus();
    }
}
