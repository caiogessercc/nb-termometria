import { onReady } from "../utils/dom.ts";
import { VideoEmbed } from "../components/video-embed.js";
import { MapEmbed } from "../components/map-embed.js";

onReady(() => {
    document.querySelectorAll('[data-js="video"]').forEach((element) => {
        new VideoEmbed(element).init();
    });
    document.querySelectorAll('[data-js="map"]').forEach((element) => {
        new MapEmbed(element).init();
    });
});
