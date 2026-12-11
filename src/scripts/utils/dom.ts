export type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface CreateElementOptions {
    className?: string;
    text?: string;
    attrs?: Record<string, string>;
    children?: readonly (Node | string)[];
}

/**
 * @param callback função a executar
 */
export function onReady(callback: () => void): void {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", callback, { once: true });
        return;
    }
    callback();
}

/**
 * @param tag nome da tag
 * @param options classe, texto, atributos e filhos
 */
export function createElement<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    { className = "", text = "", attrs = {}, children = [] }: CreateElementOptions = {},
): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    if (className) {
        element.className = className;
    }
    if (text) {
        element.textContent = text;
    }
    for (const [name, value] of Object.entries(attrs)) {
        element.setAttribute(name, value);
    }
    element.append(...children);
    return element;
}

export function isFieldElement(target: unknown): target is FieldElement {
    return (
        target instanceof HTMLInputElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLTextAreaElement
    );
}
