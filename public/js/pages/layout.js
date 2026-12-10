import { onReady } from "../utils/dom.js";
import { Header } from "../components/header.js";

/** Liga o comportamento do menu. Header e footer já vêm prontos no HTML. */
onReady(() => {
    const headerElement = document.querySelector('[data-js="header"]');

    if (headerElement) {
        new Header(headerElement).init();
    }
});
