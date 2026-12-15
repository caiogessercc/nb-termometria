interface SitePage {
    name: string;
    path: string;
}

/** Páginas do site cobertas pelos testes e2e. */
export const PAGES: readonly SitePage[] = [
    { name: "Início", path: "/" },
    { name: "Produtos", path: "/produtos/" },
    { name: "Sobre", path: "/sobre/" },
    { name: "Contato", path: "/contato/" },
    { name: "Agendamento", path: "/agendamento/" },
    { name: "Orçamento", path: "/orcamento/" },
    { name: "FAQ", path: "/faq/" },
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
