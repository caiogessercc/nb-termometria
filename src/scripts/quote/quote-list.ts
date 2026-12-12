import { createElement } from "../utils/dom.ts";
import type { Quote } from "./quote.ts";
import { describeProducts, describeRequest, describeUnits } from "./quote-summary.ts";
import type { QuoteCatalog } from "./quote-summary.ts";
import type { QuoteService } from "./quote-service.ts";

export interface QuoteListOptions {
    readonly service: QuoteService;
    readonly catalog: QuoteCatalog;
    readonly onChange?: () => void;
}

const DATE_FORMAT = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeStyle: "short" });

export class QuoteList {
    readonly #container: HTMLElement;
    readonly #service: QuoteService;
    readonly #catalog: QuoteCatalog;
    readonly #onChange: () => void;
    #abort: AbortController | null = null;

    constructor(container: Element | null, { service, catalog, onChange }: QuoteListOptions) {
        if (!(container instanceof HTMLElement)) {
            throw new TypeError("QuoteList espera um elemento HTML.");
        }
        this.#container = container;
        this.#service = service;
        this.#catalog = catalog;
        this.#onChange = onChange ?? (() => undefined);
    }

    init(): void {
        this.destroy();
        this.#abort = new AbortController();
        this.#container.addEventListener(
            "click",
            (event) => {
                void this.#handleClick(event);
            },
            { signal: this.#abort.signal },
        );
        void this.render();
    }

    destroy(): void {
        this.#abort?.abort();
        this.#abort = null;
    }

    async render(): Promise<void> {
        const quotes = await this.#service.list();
        if (quotes.length === 0) {
            this.#container.replaceChildren(
                createElement("p", {
                    className: "quote-list__empty",
                    text: "Você ainda não tem orçamentos neste navegador.",
                }),
            );
            return;
        }
        const items = quotes.map((quote) =>
            createElement("li", {
                className: "quote-card",
                children: this.#createCardContent(quote),
            }),
        );
        this.#container.replaceChildren(
            createElement("ul", {
                className: "quote-list__items",
                attrs: { role: "list" },
                children: items,
            }),
        );
    }

    #createCardContent(quote: Quote): HTMLElement[] {
        const place = `${describeUnits(quote, this.#catalog)}, ${quote.city}/${quote.state}`;
        const content: HTMLElement[] = [
            createElement("p", {
                className: "quote-card__protocol",
                text: `Protocolo ${quote.protocol}`,
            }),
            createElement("h3", {
                className: "quote-card__title",
                text: describeRequest(quote, this.#catalog),
            }),
            createElement("p", { className: "quote-card__line", text: place }),
        ];
        const products = describeProducts(quote, this.#catalog);
        if (products.length > 0) {
            content.push(
                createElement("p", {
                    className: "quote-card__line",
                    text: `Produtos: ${products.join(", ")}`,
                }),
            );
        }
        content.push(
            createElement("p", {
                className: "quote-card__line",
                children: [
                    "Criado em ",
                    createElement("time", {
                        text: DATE_FORMAT.format(new Date(quote.createdAt)),
                        attrs: { datetime: quote.createdAt },
                    }),
                ],
            }),
            createElement("div", {
                className: "quote-card__actions",
                children: [
                    createElement("button", {
                        className: "button button--secondary",
                        text: "Excluir",
                        attrs: {
                            type: "button",
                            "data-action": "remove",
                            "data-id": quote.id,
                            "aria-label": `Excluir o orçamento ${quote.protocol}`,
                        },
                    }),
                ],
            }),
        );
        return content;
    }

    async #handleClick(event: MouseEvent): Promise<void> {
        const button =
            event.target instanceof Element
                ? event.target.closest<HTMLElement>('[data-action="remove"]')
                : null;
        const id = button?.dataset.id;
        if (id === undefined) {
            return;
        }
        await this.#service.remove(id);
        await this.render();
        this.#container.focus({ preventScroll: true });
        this.#onChange();
    }
}
