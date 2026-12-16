import type { Locale } from "../locales.ts";

type DateKey = "nb" | "nied";

type StoryPart = string | { date: DateKey };

export interface SobreContent {
    title: string;
    description: string;
    schemaName: string;
    heading: string;
    history: {
        title: string;
        story: readonly StoryPart[];
        products: string;
    };
    timeline: {
        title: string;
        founding: string;
        niedFounding: string;
        todayLabel: string;
        today: string;
    };
    dates: Record<DateKey, string>;
}

export const SOBRE: Record<Locale, SobreContent> = {
    "pt-BR": {
        title: "Sobre a NB Termometria | Desde 2010 em Sorriso, MT",
        description:
            "Conheça a história da NB Termometria, fundada em 2010 em Sorriso (MT), com instalação e assistência técnica em sistemas de termometria para silos e armazéns.",
        schemaName: "Sobre a NB Termometria",
        heading: "Sobre a NB Termometria",
        history: {
            title: "Nossa história",
            story: [
                "A NB Termometria foi fundada em ",
                { date: "nb" },
                ", prestando serviços de instalação e assistência técnica em sistemas de termometria portáteis e central para silos e armazéns. Em ",
                { date: "nied" },
                ", foi fundada a Nied e Cia Ltda, com o objetivo de fornecer equipamentos e peças de reposição em sistemas de termometria. Atualmente, a NB Termometria e a Nied e Cia Ltda vêm se consolidando nos estados de Mato Grosso e Mato Grosso do Sul, buscando expandir para os demais estados do país.",
            ],
            products:
                "A Nied e Cia Ltda possui hoje sua própria linha de equipamentos de termometria portátil e central, além de termômetro digital para secador.",
        },
        timeline: {
            title: "Linha do tempo",
            founding:
                "Fundação da NB Termometria, com instalação e assistência técnica em termometria.",
            niedFounding:
                "Fundação da Nied e Cia Ltda, para fornecer equipamentos e peças de reposição.",
            todayLabel: "Hoje",
            today: "Atuação em Mato Grosso e Mato Grosso do Sul, com linha própria de equipamentos.",
        },
        dates: { nb: "07 de junho de 2010", nied: "24 de julho de 2018" },
    },
    en: {
        title: "About NB Termometria | Since 2010 in Sorriso, MT",
        description:
            "Learn the story of NB Termometria, founded in 2010 in Sorriso (MT), with installation and technical support for temperature monitoring systems in grain silos and warehouses.",
        schemaName: "About NB Termometria",
        heading: "About NB Termometria",
        history: {
            title: "Our story",
            story: [
                "NB Termometria was founded on ",
                { date: "nb" },
                ", providing installation and technical support services for portable and central temperature monitoring systems in silos and warehouses. On ",
                { date: "nied" },
                ", Nied e Cia Ltda was founded, with the goal of supplying equipment and spare parts for temperature monitoring systems. Today, NB Termometria and Nied e Cia Ltda are consolidating their presence in the states of Mato Grosso and Mato Grosso do Sul, seeking to expand to other states in the country.",
            ],
            products:
                "Nied e Cia Ltda now has its own line of portable and central temperature monitoring equipment, as well as a digital thermometer for grain dryers.",
        },
        timeline: {
            title: "Timeline",
            founding:
                "Founding of NB Termometria, with installation and technical support for temperature monitoring.",
            niedFounding: "Founding of Nied e Cia Ltda, to supply equipment and spare parts.",
            todayLabel: "Today",
            today: "Operating in Mato Grosso and Mato Grosso do Sul, with its own line of equipment.",
        },
        dates: { nb: "June 7, 2010", nied: "July 24, 2018" },
    },
    de: {
        title: "Über NB Termometria | Seit 2010 in Sorriso, MT",
        description:
            "Lernen Sie die Geschichte von NB Termometria kennen: 2010 in Sorriso (MT) gegründet, mit Installation und technischem Kundendienst für Temperaturmesssysteme in Getreidesilos und Getreidelagern.",
        schemaName: "Über NB Termometria",
        heading: "Über NB Termometria",
        history: {
            title: "Unsere Geschichte",
            story: [
                "NB Termometria wurde am ",
                { date: "nb" },
                " gegründet und bietet Installation und technischen Kundendienst für tragbare und zentrale Temperaturmesssysteme in Silos und Getreidelagern an. Am ",
                { date: "nied" },
                " wurde die Nied e Cia Ltda gegründet, mit dem Ziel, Geräte und Ersatzteile für Temperaturmesssysteme zu liefern. Heute festigen NB Termometria und Nied e Cia Ltda ihre Präsenz in den Bundesstaaten Mato Grosso und Mato Grosso do Sul und wollen auf weitere Bundesstaaten des Landes expandieren.",
            ],
            products:
                "Die Nied e Cia Ltda hat heute eine eigene Produktlinie für tragbare und zentrale Temperaturmessgeräte sowie ein digitales Thermometer für Getreidetrockner.",
        },
        timeline: {
            title: "Zeitleiste",
            founding:
                "Gründung von NB Termometria mit Installation und technischem Kundendienst für Temperaturmessung.",
            niedFounding:
                "Gründung der Nied e Cia Ltda zur Lieferung von Geräten und Ersatzteilen.",
            todayLabel: "Heute",
            today: "Tätig in Mato Grosso und Mato Grosso do Sul, mit eigener Produktlinie.",
        },
        dates: { nb: "7. Juni 2010", nied: "24. Juli 2018" },
    },
};
