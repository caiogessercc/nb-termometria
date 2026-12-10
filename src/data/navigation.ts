export type PageKey = "home" | "sobre" | "produtos" | "agendamento" | "contato";

export interface NavItem {
    key: PageKey;
    href: string;
    label: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
    { key: "home", href: "/", label: "Home" },
    { key: "sobre", href: "/sobre/", label: "Sobre" },
    { key: "produtos", href: "/produtos/", label: "Produtos" },
    { key: "agendamento", href: "/agendamento/", label: "Agendamento" },
    { key: "contato", href: "/contato/", label: "Contato" },
];
