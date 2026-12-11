import { createElement } from "../utils/dom.ts";

let dialogCount = 0;

export type DialogVariant = "primary" | "secondary";

export interface DialogAction {
    readonly label: string;
    readonly href?: string;
    readonly external?: boolean;
    readonly variant?: DialogVariant;
    readonly onClick?: () => void;
}

export interface DialogOptions {
    readonly title: string;
    readonly content?: readonly (Node | string)[];
    readonly actions?: readonly DialogAction[];
}

/**
 * Janela modal sobre o <dialog> nativo (foco preso, Esc fecha e o foco volta ao botão de origem).
 * Cada open() cria um <dialog> novo e o remove ao fechar.
 * @example
 * new Dialog({
 *     title: "Aviso",
 *     content: [createElement("p", { text: "Texto" })],
 *     actions: [{ label: "Entendi", variant: "primary" }],
 * }).open();
 */
export class Dialog {
    readonly #title: string;
    readonly #content: readonly (Node | string)[];
    readonly #actions: readonly DialogAction[];
    #element: HTMLDialogElement | null = null;

    constructor({ title, content = [], actions = [] }: DialogOptions) {
        this.#title = title;
        this.#content = content;
        this.#actions = actions;
    }

    get isOpen(): boolean {
        return this.#element?.open === true;
    }

    open(): void {
        if (this.isOpen) {
            return;
        }
        const element = this.#build();
        this.#element = element;
        document.body.append(element);
        element.showModal();
    }

    close(): void {
        this.#element?.close();
    }

    #build(): HTMLDialogElement {
        dialogCount += 1;
        const titleId = `dialog-title-${dialogCount}`;
        const body = createElement("div", {
            className: "dialog__body",
            children: [
                createElement("h2", {
                    className: "dialog__title",
                    text: this.#title,
                    attrs: { id: titleId },
                }),
                createElement("div", {
                    className: "dialog__content",
                    children: this.#content,
                }),
                createElement("div", {
                    className: "dialog__actions",
                    children: this.#actions.map((action) => this.#createAction(action)),
                }),
            ],
        });
        const element = createElement("dialog", {
            className: "dialog",
            attrs: { "aria-labelledby": titleId },
            children: [body],
        });
        element.addEventListener("click", (event) => {
            if (event.target === element) {
                element.close();
            }
        });
        element.addEventListener(
            "close",
            () => {
                element.remove();
            },
            { once: true },
        );
        return element;
    }

    #createAction({
        label,
        href,
        external = false,
        variant = "secondary",
        onClick,
    }: DialogAction): HTMLElement {
        const className = `button button--${variant}`;
        if (href) {
            const attrs: Record<string, string> = external
                ? { href, target: "_blank", rel: "noopener noreferrer" }
                : { href };
            const hint = external
                ? [
                      createElement("span", {
                          className: "visually-hidden",
                          text: " (abre em nova aba)",
                      }),
                  ]
                : [];
            return createElement("a", {
                className,
                attrs,
                children: [label, ...hint],
            });
        }
        const button = createElement("button", {
            className,
            text: label,
            attrs: { type: "button" },
        });
        button.addEventListener("click", () => {
            onClick?.();
            this.close();
        });
        return button;
    }
}
