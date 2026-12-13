export type PageKey =
    "home" | "sobre" | "produtos" | "orcamento" | "agendamento" | "faq" | "contato";

export interface NavItem {
    key: PageKey;
    href: string;
    label: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
    { key: "home", href: "/", label: "Home" },
    { key: "sobre", href: "/sobre/", label: "Sobre" },
    { key: "produtos", href: "/produtos/", label: "Produtos" },
    { key: "orcamento", href: "/orcamento/", label: "Orçamento" },
    { key: "agendamento", href: "/agendamento/", label: "Agendamento" },
    { key: "faq", href: "/faq/", label: "FAQ" },
    { key: "contato", href: "/contato/", label: "Contato" },
];
