import { MapEmbed } from "../components/map-embed.ts";
import { VideoEmbed } from "../components/video-embed.ts";
import { onReady } from "../utils/dom.ts";

onReady(() => {
    document.querySelectorAll('[data-js="video"]').forEach((element) => {
        new VideoEmbed(element).init();
    });
    document.querySelectorAll('[data-js="map"]').forEach((element) => {
        new MapEmbed(element).init();
    });
});
