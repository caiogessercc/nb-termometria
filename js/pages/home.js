import { onReady } from "../utils/dom.js";
import { VideoEmbed } from "../components/video-embed.js";

onReady(() => {
    document.querySelectorAll('[data-js="video"]').forEach((element) => {
        new VideoEmbed(element).init();
    });
});
