import { Carousel } from "../components/carousel.ts";
import { onReady } from "../utils/dom.ts";

onReady(() => {
    document.querySelectorAll('[data-js="carousel"]').forEach((element) => {
        new Carousel(element).init();
    });
});
