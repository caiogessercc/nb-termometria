import { createElement } from "../utils/dom.js";
import { createIcon } from "./icons.js";

/**
 * Footer padrão do site: sobre, navegação, contato da empresa, projeto/equipe e direitos.
 * Recebe os dados prontos (config/site.js); não conhece a origem deles.
 * @example
 * new Footer(document.querySelector('[data-js="footer"]'), { site, navItems, contact, team }).init();
 */
export class Footer {
    #element;
    #data;

    /**
     * @param {HTMLElement} element Contêiner vazio (<footer>).
     * @param {{ site: object, navItems: Array<{label: string, href: string}>, contact: object, team: Array<{name: string, github: string}> }} data
     */
    constructor(element, data) {
        if (!(element instanceof HTMLElement)) {
            throw new TypeError("Footer espera um elemento HTML.");
        }
        const { site, navItems, contact, team } = data ?? {};
        if (!site || !navItems || !contact || !team) {
            throw new TypeError(
                "Footer precisa de site, navItems, contact e team.",
            );
        }
        this.#element = element;
        this.#data = { site, navItems, contact, team };
    }

    /** Monta o DOM do rodapé. */
    init() {
        const { site, navItems, contact, team } = this.#data;
        const sections = [
            createAboutSection(site),
            createNavSection(navItems),
            createContactSection(contact),
            createProjectSection(site, team),
        ];
        const inner = createElement("div", {
            className: "footer__inner container",
            children: sections,
        });
        this.#element.replaceChildren(inner, createLegalBar(site));
    }

    /** Remove o conteúdo criado. */
    destroy() {
        this.#element.replaceChildren();
    }
}

function createSection(title, content) {
    const heading = createElement("h2", {
        className: "footer__title",
        text: title,
    });
    return createElement("div", {
        className: "footer__section",
        children: [heading, ...content],
    });
}

/** Cada item pode ser um nó ou uma lista de nós/textos. */
function createList(items, className = "footer__list") {
    const listItems = items.map((item) =>
        createElement("li", { children: Array.isArray(item) ? item : [item] }),
    );
    return createElement("ul", {
        className,
        attrs: { role: "list" },
        children: listItems,
    });
}

/** Link externo: abre em nova aba e avisa isso para leitores de tela. */
function createExternalLink(href, children) {
    const hint = createElement("span", {
        className: "visually-hidden",
        text: " (abre em nova aba)",
    });
    return createElement("a", {
        className: "footer__link",
        attrs: { href, target: "_blank", rel: "noopener noreferrer" },
        children: [...children, hint],
    });
}

function createAboutSection(site) {
    const notice = createElement("p", {
        className: "footer__text",
        text: site.academicNotice,
    });
    const official = createExternalLink(site.officialUrl, [
        "Visitar o site oficial da empresa",
    ]);
    return createSection("Sobre este site", [notice, official]);
}

function createNavSection(items) {
    const links = items.map(({ label, href }) =>
        createElement("a", {
            className: "footer__link",
            text: label,
            attrs: { href },
        }),
    );
    const nav = createElement("nav", {
        attrs: { "aria-label": "Rodapé" },
        children: [createList(links)],
    });
    return createSection("Navegação", [nav]);
}

function createContactSection({ address, phones, email, social }) {
    const lines = address.map((line) =>
        createElement("span", { className: "footer__line", text: line }),
    );
    const phoneItems = phones.map(({ label, display, tel }) => [
        `${label}: `,
        createElement("a", {
            className: "footer__link",
            text: display,
            attrs: { href: `tel:${tel}` },
        }),
    ]);
    const mailItem = [
        "E-mail: ",
        createElement("a", {
            className: "footer__link",
            text: email,
            attrs: { href: `mailto:${email}` },
        }),
    ];
    const contactBlock = createElement("address", {
        className: "footer__address",
        children: [...lines, createList([...phoneItems, mailItem])],
    });
    const socialLinks = social.map(({ name, url }) =>
        createExternalLink(url, [name]),
    );
    return createSection("Contato da empresa", [
        contactBlock,
        createList(socialLinks, "footer__list footer__list--inline"),
    ]);
}

function createProjectSection(site, team) {
    const repository = createExternalLink(site.repositoryUrl, [
        createIcon("github", "footer__icon"),
        createElement("span", { text: "Repositório do projeto" }),
    ]);
    const members = team.map(({ name, github }) =>
        createExternalLink(github, [
            createIcon("github", "footer__icon"),
            createElement("span", { text: name }),
            createElement("span", {
                className: "visually-hidden",
                text: " (perfil no GitHub)",
            }),
        ]),
    );
    const summary = createElement("summary", {
        text: `Equipe do projeto (${team.length})`,
    });
    const teamBlock = createElement("details", {
        className: "footer__team",
        children: [
            summary,
            createList(members, "footer__list footer__team-list"),
        ],
    });
    return createSection("Projeto", [repository, teamBlock]);
}

function createLegalBar(site) {
    const lines = [
        `© ${site.year} ${site.name} · Projeto acadêmico, Unesc.`,
        site.rights.brand,
        site.rights.creation,
        site.rights.usage,
    ];
    const paragraphs = lines.map((text) =>
        createElement("p", { className: "footer__legal-text", text }),
    );
    const inner = createElement("div", {
        className: "container",
        children: paragraphs,
    });
    return createElement("div", {
        className: "footer__legal",
        children: [inner],
    });
}
