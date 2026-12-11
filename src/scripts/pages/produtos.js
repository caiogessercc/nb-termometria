import { onReady } from "../utils/dom.ts";
import { Carousel } from "../components/carousel.js";

onReady(() => {
    document
        .querySelectorAll('[data-js="carousel"]')
        .forEach((element) => new Carousel(element).init());
});
