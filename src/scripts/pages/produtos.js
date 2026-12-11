import { onReady } from "../utils/dom.ts";
import { Carousel } from "../components/carousel.ts";

onReady(() => {
    document
        .querySelectorAll('[data-js="carousel"]')
        .forEach((element) => new Carousel(element).init());
});
