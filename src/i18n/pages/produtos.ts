import type { Locale } from "../locales.ts";

export interface ProdutosContent {
    list: {
        title: string;
        description: string;
        schemaName: string;
        listName: string;
        heading: string;
        intro: string;
        carouselRole: string;
        carouselLabel: string;
        previous: string;
        next: string;
        viewProduct: string;
        slide: (position: number, total: number) => string;
    };
    product: {
        breadcrumbLabel: string;
        about: string;
        cta: string;
        quote: string;
        back: string;
        descriptionSuffix: string;
        lowercasePitch: boolean;
    };
}

export const PRODUTOS: Record<Locale, ProdutosContent> = {
    "pt-BR": {
        list: {
            title: "Produtos de termometria para silos | NB Termometria",
            description:
                "Sensores tipo K de 15 m e 25 m, termômetro digital, sensor de nível rotativo, cabo pêndulo e sistemas de termometria portátil e central para silos e armazéns.",
            schemaName: "Produtos de termometria para silos",
            listName: "Produtos NB Termometria",
            heading: "Produtos de termometria para silos",
            intro: "Conheça nossos equipamentos para silos e armazéns de grãos.",
            carouselRole: "carrossel",
            carouselLabel: "Produtos",
            previous: "Produtos anteriores",
            next: "Próximos produtos",
            viewProduct: "Ver produto",
            slide: (position, total) => `${position} de ${total}`,
        },
        product: {
            breadcrumbLabel: "Você está em",
            about: "Sobre o produto",
            cta: "Para detalhes técnicos e condições comerciais, solicite um orçamento.",
            quote: "Solicitar orçamento",
            back: "Voltar aos produtos",
            descriptionSuffix: "Termometria para silos e armazéns de grãos.",
            lowercasePitch: true,
        },
    },
    en: {
        list: {
            title: "Temperature monitoring products for silos | NB Termometria",
            description:
                "Type K sensors (15 m and 25 m), digital thermometer, rotary level sensor, pendulum cable and portable and central temperature monitoring systems for silos and warehouses.",
            schemaName: "Temperature monitoring products for silos",
            listName: "NB Termometria products",
            heading: "Temperature monitoring products for silos",
            intro: "Explore our equipment for grain silos and warehouses.",
            carouselRole: "carousel",
            carouselLabel: "Products",
            previous: "Previous products",
            next: "Next products",
            viewProduct: "View product",
            slide: (position, total) => `${position} of ${total}`,
        },
        product: {
            breadcrumbLabel: "You are here",
            about: "About the product",
            cta: "For technical details and commercial terms, request a quote.",
            quote: "Request a quote",
            back: "Back to products",
            descriptionSuffix: "Temperature monitoring for grain silos and warehouses.",
            lowercasePitch: true,
        },
    },
    de: {
        list: {
            title: "Produkte zur Temperaturmessung für Silos | NB Termometria",
            description:
                "Typ-K-Sensoren (15 m und 25 m), digitale Thermometer, Drehflügel-Füllstandssensoren, Pendelkabel sowie tragbare und zentrale Temperaturmesssysteme für Silos und Getreidelager.",
            schemaName: "Produkte zur Temperaturmessung für Silos",
            listName: "Produkte von NB Termometria",
            heading: "Produkte zur Temperaturmessung für Silos",
            intro: "Entdecken Sie unsere Geräte für Getreidesilos und Getreidelager.",
            carouselRole: "Karussell",
            carouselLabel: "Produkte",
            previous: "Vorherige Produkte",
            next: "Nächste Produkte",
            viewProduct: "Produkt ansehen",
            slide: (position, total) => `${position} von ${total}`,
        },
        product: {
            breadcrumbLabel: "Sie sind hier",
            about: "Über das Produkt",
            cta: "Für technische Details und Konditionen fordern Sie ein Angebot an.",
            quote: "Angebot anfragen",
            back: "Zurück zu den Produkten",
            descriptionSuffix: "Temperaturmessung für Getreidesilos und Getreidelager.",
            lowercasePitch: false,
        },
    },
};
