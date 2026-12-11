import { Header } from "../components/header.ts";
import { onReady } from "../utils/dom.ts";

onReady(() => {
    const headerElement = document.querySelector('[data-js="header"]');

    if (headerElement) {
        new Header(headerElement).init();
    }
});
