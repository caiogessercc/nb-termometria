/**
 * Dados do site em um só lugar.
 * Para mudar texto, link ou telefone, edite apenas este arquivo.
 */

/** @typedef {{ label: string, href: string }} NavItem */

export const SITE = Object.freeze({
    name: "NB Termometria",
    year: 2026,
    officialUrl: "https://nbtermometria.com.br/",
    logoUrl: "/img/logo/logo-header.webp",
    repositoryUrl: "https://github.com/caiogessercc/nb-termometria",
    academicNotice:
        "Projeto acadêmico da disciplina Desenvolvimento de Aplicações I (Ciência da Computação, Unesc). Este não é o site oficial da empresa.",
    rights: Object.freeze({
        brand: "Nome, marca, logotipo e informações institucionais pertencem à NB Termometria LTDA ME e são usados neste projeto com autorização da empresa, formalizada em contrato.",
        creation:
            "Código-fonte, estrutura e design deste site foram criados pela equipe do projeto como trabalho acadêmico da Unesc.",
        usage: "Uso restrito a fins acadêmicos. A reprodução ou o uso comercial do conteúdo da empresa depende de autorização dela.",
    }),
});

/** @type {ReadonlyArray<NavItem>} */
export const NAV_ITEMS = Object.freeze([
    { label: "Home", href: "/" },
    { label: "Sobre", href: "/sobre/" },
    { label: "Produtos", href: "/produtos/" },
    { label: "Agendamento", href: "/agendamento/" },
    { label: "Contato", href: "/contato/" },
]);

export const CONTACT = Object.freeze({
    address: [
        "Avenida Mario Raiter, 2580",
        "Green Park",
        "Sorriso – MT, 78891-180",
    ],
    phones: [
        { label: "Vendas", display: "(66) 98467-5119", tel: "+5566984675119" },
        {
            label: "Escritório",
            display: "(66) 2013-2800",
            tel: "+556620132800",
        },
    ],
    email: "vendas@nbtermometria.com.br",
    social: [
        {
            name: "Instagram",
            url: "https://www.instagram.com/nb_termometria_nied_e_cia_ltda",
        },
        {
            name: "Facebook",
            url: "https://www.facebook.com/people/NB-Termometria/pfbid02qWMzsCd9SpKsgHwaoQxaxnfrcjLg335rNbw8VPU5QpsgB3HjymLL738UYYCqJeYcl/",
        },
        {
            name: "LinkedIn",
            url: "https://www.linkedin.com/in/nb-termometria-nied-e-cia-ltda-678828205/",
        },
    ],
});

export const TEAM = Object.freeze([
    {
        name: "Caio Gesser Custodio",
        github: "https://github.com/caiogessercc",
    },
    {
        name: "Carlos Rodolfo Nied",
        github: "https://github.com/carlos-nied",
    },
    {
        name: "Eduardo Cardoso Cichella",
        github: "https://github.com/duduzera0234",
    },
    {
        name: "Igor de Souza Bitencourt",
        github: "https://github.com/igorsbitencourt",
    },
    {
        name: "Lucas Peruchi",
        github: "https://github.com/kuraco",
    },
    {
        name: "Leonardo Z. M. Damazio",
        github: "https://github.com/SllotayZ",
    },
]);
