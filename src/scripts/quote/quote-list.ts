import { createElement } from "../utils/dom.ts";
import type { Quote } from "./quote.ts";
import { describeProducts, describeRequest, describeUnits } from "./quote-summary.ts";
import type { QuoteCatalog } from "./quote-summary.ts";
import type { QuoteService } from "./quote-service.ts";

export interface QuoteListOptions {
    readonly service: QuoteService;
    readonly catalog: QuoteCatalog;
    readonly pageSize?: number;
    readonly onChange?: () => void;
}

type PageDirection = "prev" | "next";

const DEFAULT_PAGE_SIZE = 3;
const DATE_FORMAT = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeStyle: "short" });

export class QuoteList {
    readonly #container: HTMLElement;
    readonly #service: QuoteService;
    readonly #catalog: QuoteCatalog;
    readonly #pageSize: number;
    readonly #onChange: () => void;
    #abort: AbortController | null = null;
    #page = 0;
    #knownCount = 0;

    constructor(
        container: Element | null,
        { service, catalog, pageSize, onChange }: QuoteListOptions,
    ) {
        if (!(container instanceof HTMLElement)) {
            throw new TypeError("QuoteList espera um elemento HTML.");
        }
        this.#container = container;
        this.#service = service;
        this.#catalog = catalog;
        this.#pageSize = pageSize ?? DEFAULT_PAGE_SIZE;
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
            this.#page = 0;
            this.#knownCount = 0;
            this.#container.replaceChildren(
                createElement("p", {
                    className: "quote-list__empty",
                    text: "Você ainda não tem orçamentos neste navegador.",
                }),
            );
            return;
        }
        const pageCount = Math.ceil(quotes.length / this.#pageSize);
        this.#page = quotes.length > this.#knownCount ? 0 : Math.min(this.#page, pageCount - 1);
        this.#knownCount = quotes.length;

        const start = this.#page * this.#pageSize;
        const items = quotes.slice(start, start + this.#pageSize).map((quote) =>
            createElement("li", {
                className: "quote-card",
                children: this.#createCardContent(quote),
            }),
        );
        const content: HTMLElement[] = [
            createElement("ul", {
                className: "quote-list__items",
                attrs: { role: "list" },
                children: items,
            }),
        ];
        if (pageCount > 1) {
            content.push(this.#createPager(pageCount));
        }
        this.#container.replaceChildren(...content);
    }

    #createPager(pageCount: number): HTMLElement {
        const createButton = (direction: PageDirection, text: string, disabled: boolean) =>
            createElement("button", {
                className: "button button--secondary",
                text,
                attrs: {
                    type: "button",
                    "data-pager": direction,
                    ...(disabled ? { disabled: "" } : {}),
                },
            });
        return createElement("nav", {
            className: "quote-list__pager",
            attrs: { "aria-label": "Páginas da lista de orçamentos" },
            children: [
                createButton("prev", "Anterior", this.#page === 0),
                createElement("p", {
                    className: "quote-list__page",
                    text: `Página ${this.#page + 1} de ${pageCount}`,
                }),
                createButton("next", "Próxima", this.#page === pageCount - 1),
            ],
        });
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
            createElement("a", {
                className: "button button--secondary",
                text: "Agendar visita técnica",
                attrs: {
                    href: `/agendamento/?orcamento=${encodeURIComponent(quote.id)}`,
                    "aria-label": `Agendar visita técnica para o orçamento ${quote.protocol}`,
                },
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

    async #changePage(direction: PageDirection): Promise<void> {
        this.#page += direction === "next" ? 1 : -1;
        await this.render();
        const enabled = [
            ...this.#container.querySelectorAll<HTMLElement>("[data-pager]:not(:disabled)"),
        ];
        (enabled.find((button) => button.dataset.pager === direction) ?? enabled[0])?.focus();
    }

    async #handleClick(event: MouseEvent): Promise<void> {
        if (!(event.target instanceof Element)) {
            return;
        }
        const pager = event.target.closest<HTMLElement>("[data-pager]");
        if (pager !== null) {
            await this.#changePage(pager.dataset.pager === "next" ? "next" : "prev");
            return;
        }
        const id = event.target.closest<HTMLElement>('[data-action="remove"]')?.dataset.id;
        if (id === undefined) {
            return;
        }
        await this.#service.remove(id);
        await this.render();
        this.#container.focus({ preventScroll: true });
        this.#onChange();
    }
}
