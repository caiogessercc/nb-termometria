import type { Locale } from "../locales.ts";

export interface HomeContent {
    title: string;
    description: string;
    schemaDescription: string;
    newTab: string;
    services: {
        catalog: string;
        sale: string;
        installation: string;
        support: string;
    };
    hero: {
        title: string;
        lead: string;
        products: string;
        contact: string;
    };
    about: {
        title: string;
        text: string;
        listIntro: string;
        items: readonly string[];
    };
    video: {
        title: string;
        fallback: string;
        playLabel: string;
    };
    solutions: {
        title: string;
        intro: string;
        items: readonly string[];
    };
    control: {
        title: string;
        text: string;
    };
    location: {
        title: string;
        text: string;
        mapLink: string;
        mapTitle: string;
        mapNoScript: string;
        loadHint: string;
        loadButton: string;
    };
}

export const HOME: Record<Locale, HomeContent> = {
    "pt-BR": {
        title: "NB Termometria | Termometria para silos e armazéns de grãos",
        description:
            "Fornecimento e instalação de equipamentos de termometria para silos e armazéns de grãos em Sorriso, MT. Venda, instalação e assistência técnica.",
        schemaDescription:
            "Fornecimento e instalação de equipamentos de termometria para silos e armazéns de grãos, com venda, instalação e assistência técnica.",
        newTab: "(abre em nova aba)",
        services: {
            catalog: "Serviços",
            sale: "Venda",
            installation: "Instalação",
            support: "Assistência técnica",
        },
        hero: {
            title: "Termometria para silos e armazéns de grãos",
            lead: "A NB Termometria fornece, instala e presta assistência técnica em sistemas de termometria para ajudar você a acompanhar a temperatura dos grãos armazenados.",
            products: "Conheça os produtos",
            contact: "Fale com a gente",
        },
        about: {
            title: "Conheça a NB e a Nied & Cia",
            text: "Visamos a agilidade e a qualidade no atendimento aos nossos clientes, colaborando para boas práticas e segurança no processo de armazenagem de grãos.",
            listIntro: "Contamos com:",
            items: [
                "Sistemas de termometria para silos e armazéns",
                "Termômetros digitais",
                "Sensores de temperatura",
                "Sensores de nível para secadores de grãos",
                "Assistência técnica em sistemas de termometria de diversas marcas existentes no mercado",
            ],
        },
        video: {
            title: "Conheça a NB e Nied & Cia",
            fallback: "Assistir ao vídeo no YouTube",
            playLabel: "Reproduzir vídeo",
        },
        solutions: {
            title: "Soluções em termometria",
            intro: "Conte com suporte para as etapas essenciais do seu sistema de termometria:",
            items: ["Venda de equipamentos", "Instalação de sistemas", "Assistência técnica"],
        },
        control: {
            title: "Mais controle para o armazenamento de grãos",
            text: "O acompanhamento da temperatura ajuda a identificar variações no interior do silo e contribui para decisões mais seguras durante o armazenamento.",
        },
        location: {
            title: "Localização",
            text: "Estamos em Sorriso, Mato Grosso, e atendemos projetos em Mato Grosso e Mato Grosso do Sul.",
            mapLink: "Abrir no Google Maps",
            mapTitle: "Mapa com a localização da NB Termometria em Sorriso, MT",
            mapNoScript:
                "O mapa interativo precisa de JavaScript. Use o botão “Abrir no Google Maps” para ver a localização.",
            loadHint: "O mapa é fornecido pelo Google e só é carregado quando você pedir.",
            loadButton: "Carregar mapa",
        },
    },
    en: {
        title: "NB Termometria | Temperature monitoring for grain silos and warehouses",
        description:
            "Supply and installation of temperature monitoring equipment for grain silos and warehouses in Sorriso, MT, Brazil. Sales, installation and technical support.",
        schemaDescription:
            "Supply and installation of temperature monitoring equipment for grain silos and warehouses, with sales, installation and technical support.",
        newTab: "(opens in a new tab)",
        services: {
            catalog: "Services",
            sale: "Sales",
            installation: "Installation",
            support: "Technical support",
        },
        hero: {
            title: "Temperature monitoring for grain silos and warehouses",
            lead: "NB Termometria supplies, installs and provides technical support for temperature monitoring systems, helping you keep track of the temperature of stored grain.",
            products: "Explore our products",
            contact: "Get in touch",
        },
        about: {
            title: "Meet NB and Nied & Cia",
            text: "We aim for fast, high-quality service to our customers, supporting good practices and safety in grain storage.",
            listIntro: "We offer:",
            items: [
                "Temperature monitoring systems for silos and warehouses",
                "Digital thermometers",
                "Temperature sensors",
                "Level sensors for grain dryers",
                "Technical support for temperature monitoring systems from many brands available on the market",
            ],
        },
        video: {
            title: "Meet NB and Nied & Cia",
            fallback: "Watch the video on YouTube",
            playLabel: "Play video",
        },
        solutions: {
            title: "Temperature monitoring solutions",
            intro: "Count on support for the essential stages of your temperature monitoring system:",
            items: ["Equipment sales", "System installation", "Technical support"],
        },
        control: {
            title: "More control over grain storage",
            text: "Tracking temperature helps identify variations inside the silo and supports safer decisions during storage.",
        },
        location: {
            title: "Location",
            text: "We are based in Sorriso, Mato Grosso, and serve projects in Mato Grosso and Mato Grosso do Sul.",
            mapLink: "Open in Google Maps",
            mapTitle: "Map showing the location of NB Termometria in Sorriso, MT",
            mapNoScript:
                "The interactive map needs JavaScript. Use the “Open in Google Maps” button to see the location.",
            loadHint: "The map is provided by Google and only loads when you ask.",
            loadButton: "Load map",
        },
    },
    de: {
        title: "NB Termometria | Temperaturmessung für Getreidesilos und Getreidelager",
        description:
            "Lieferung und Installation von Temperaturmesssystemen für Getreidesilos und Getreidelager in Sorriso, MT, Brasilien. Verkauf, Installation und technischer Kundendienst.",
        schemaDescription:
            "Lieferung und Installation von Temperaturmesssystemen für Getreidesilos und Getreidelager, mit Verkauf, Installation und technischem Kundendienst.",
        newTab: "(öffnet in einem neuen Tab)",
        services: {
            catalog: "Leistungen",
            sale: "Verkauf",
            installation: "Installation",
            support: "Technischer Kundendienst",
        },
        hero: {
            title: "Temperaturmessung für Getreidesilos und Getreidelager",
            lead: "NB Termometria liefert und installiert Temperaturmesssysteme und bietet technischen Kundendienst, damit Sie die Temperatur des gelagerten Getreides im Blick behalten.",
            products: "Produkte entdecken",
            contact: "Kontakt aufnehmen",
        },
        about: {
            title: "NB und Nied & Cia kennenlernen",
            text: "Wir legen Wert auf schnelle und hochwertige Kundenbetreuung und tragen zu bewährten Verfahren und zur Sicherheit bei der Getreidelagerung bei.",
            listIntro: "Wir bieten:",
            items: [
                "Temperaturmesssysteme für Silos und Getreidelager",
                "Digitale Thermometer",
                "Temperatursensoren",
                "Füllstandssensoren für Getreidetrockner",
                "Technischer Kundendienst für Temperaturmesssysteme verschiedener Marken auf dem Markt",
            ],
        },
        video: {
            title: "NB und Nied & Cia kennenlernen",
            fallback: "Video auf YouTube ansehen",
            playLabel: "Video abspielen",
        },
        solutions: {
            title: "Lösungen zur Temperaturmessung",
            intro: "Wir unterstützen Sie bei den wichtigsten Schritten Ihres Temperaturmesssystems:",
            items: ["Verkauf von Geräten", "Installation von Systemen", "Technischer Kundendienst"],
        },
        control: {
            title: "Mehr Kontrolle bei der Getreidelagerung",
            text: "Die Überwachung der Temperatur hilft, Schwankungen im Inneren des Silos zu erkennen, und trägt zu sichereren Entscheidungen bei der Lagerung bei.",
        },
        location: {
            title: "Standort",
            text: "Wir haben unseren Sitz in Sorriso, Mato Grosso, und betreuen Projekte in Mato Grosso und Mato Grosso do Sul.",
            mapLink: "In Google Maps öffnen",
            mapTitle: "Karte mit dem Standort von NB Termometria in Sorriso, MT",
            mapNoScript:
                "Die interaktive Karte benötigt JavaScript. Nutzen Sie die Schaltfläche „In Google Maps öffnen“, um den Standort zu sehen.",
            loadHint: "Die Karte stammt von Google und wird nur auf Ihren Wunsch geladen.",
            loadButton: "Karte laden",
        },
    },
};
