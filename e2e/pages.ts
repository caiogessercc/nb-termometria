import type { Locale } from "../src/i18n/locales.ts";

interface SitePage {
    name: string;
    path: string;
    locale?: Locale;
}

export const PAGES: readonly SitePage[] = [
    { name: "Início", path: "/" },
    { name: "Início (en)", path: "/en/", locale: "en" },
    { name: "Início (de)", path: "/de/", locale: "de" },
    { name: "Produtos", path: "/produtos/" },
    { name: "Produtos (en)", path: "/en/produtos/", locale: "en" },
    { name: "Produtos (de)", path: "/de/produtos/", locale: "de" },
    { name: "Cabo Pêndulo (en)", path: "/en/produtos/cabo-pendulo/", locale: "en" },
    { name: "Cabo Pêndulo (de)", path: "/de/produtos/cabo-pendulo/", locale: "de" },
    { name: "Sobre", path: "/sobre/" },
    { name: "Sobre (en)", path: "/en/sobre/", locale: "en" },
    { name: "Sobre (de)", path: "/de/sobre/", locale: "de" },
    { name: "Contato", path: "/contato/" },
    { name: "Contato (en)", path: "/en/contato/", locale: "en" },
    { name: "Contato (de)", path: "/de/contato/", locale: "de" },
    { name: "Agendamento", path: "/agendamento/" },
    { name: "Agendamento (en)", path: "/en/agendamento/", locale: "en" },
    { name: "Agendamento (de)", path: "/de/agendamento/", locale: "de" },
    { name: "Orçamento", path: "/orcamento/" },
    { name: "Orçamento (en)", path: "/en/orcamento/", locale: "en" },
    { name: "Orçamento (de)", path: "/de/orcamento/", locale: "de" },
    { name: "FAQ", path: "/faq/" },
    { name: "FAQ (en)", path: "/en/faq/", locale: "en" },
    { name: "FAQ (de)", path: "/de/faq/", locale: "de" },
    { name: "404", path: "/404.html" },
    { name: "Produto: Cabo Pêndulo", path: "/produtos/cabo-pendulo/" },
    {
        name: "Produto: Cabo Sensor Termopar Tipo K",
        path: "/produtos/cabo-sensor-termopar-tipo-k/",
    },
    { name: "Produto: Termômetro Digital TD4A", path: "/produtos/termometro-digital-td4a/" },
    { name: "Produto: Sensor de Nível Rotativo", path: "/produtos/sensor-de-nivel-rotativo/" },
    { name: "Produto: Thermo Smart", path: "/produtos/termometria-thermo/" },
    {
        name: "Produto: Caixas de Tomadas Inteligentes",
        path: "/produtos/caixas-de-tomadas-inteligentes/",
    },
];
