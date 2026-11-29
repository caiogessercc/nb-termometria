/**
 * Executa a função quando o DOM estiver pronto.
 * @param {() => void} callback
 */
export function onReady(callback) {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", callback, { once: true });
        return;
    }
    callback();
}

/**
 * Cria um elemento sem usar innerHTML (evita injeção de HTML).
 * @param {string} tag
 * @param {{ className?: string, text?: string, attrs?: Record<string, string>, children?: Array<Node|string> }} [options]
 * @returns {HTMLElement}
 */
export function createElement(
    tag,
    { className = "", text = "", attrs = {}, children = [] } = {},
) {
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
