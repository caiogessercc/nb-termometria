import { onReady } from "../utils/dom.js";
import { Header } from "../components/header.js";
import { Footer } from "../components/footer.js";
import { SITE, NAV_ITEMS, CONTACT, TEAM } from "../config/site.js";

/** Monta o header e o footer de todas as páginas. */
onReady(() => {
    const headerElement = document.querySelector('[data-js="header"]');
    const footerElement = document.querySelector('[data-js="footer"]');

    if (headerElement) {
        new Header(headerElement, {
            brandName: SITE.name,
            logoSrc: SITE.logoUrl,
            items: NAV_ITEMS,
            currentPath: window.location.pathname,
        }).init();
    }
    if (footerElement) {
        new Footer(footerElement, {
            site: SITE,
            navItems: NAV_ITEMS,
            contact: CONTACT,
            team: TEAM,
        }).init();
    }
});
