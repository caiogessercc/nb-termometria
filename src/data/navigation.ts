export type PageKey =
    "home" | "sobre" | "produtos" | "orcamento" | "agendamento" | "faq" | "contato";

export interface NavItem {
    key: PageKey;
    href: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
    { key: "home", href: "/" },
    { key: "sobre", href: "/sobre/" },
    { key: "produtos", href: "/produtos/" },
    { key: "orcamento", href: "/orcamento/" },
    { key: "agendamento", href: "/agendamento/" },
    { key: "faq", href: "/faq/" },
    { key: "contato", href: "/contato/" },
];
