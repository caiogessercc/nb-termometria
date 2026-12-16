import { showDemoPopupOnce } from "../components/demo-popup.ts";
import { onReady } from "../utils/dom.ts";
import { pageMessages } from "../utils/locale.ts";
import { getSessionStorage } from "../utils/storage.ts";

onReady(() => {
    const notice = document.querySelector<HTMLElement>('[data-js="demo-notice"]');
    const summary = notice?.dataset.popup;
    if (summary) {
        showDemoPopupOnce(getSessionStorage(), { title: pageMessages().demo.title, summary });
    }
});
