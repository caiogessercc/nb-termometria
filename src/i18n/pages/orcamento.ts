import type { Locale } from "../locales.ts";

export interface OrcamentoContent {
    title: string;
    description: string;
    schemaName: string;
    heading: string;
    demo: { message: string; popup: string };
    intro: string;
    noscript: { before: string; after: string };
    form: {
        title: string;
        required: string;
        optional: string;
        select: string;
        stepHeading: string;
        request: {
            legend: string;
            other: string;
            productsLegend: string;
            productsHint: string;
        };
        unit: {
            legend: string;
            other: string;
            countLabel: string;
            countHint: string;
            capacityLegend: string;
            capacityHint: string;
            capacityValueLabel: string;
            capacityValueHint: string;
            capacityUnitLabel: string;
            capacityUnitHint: string;
            cityLabel: string;
            cityHint: string;
            stateLabel: string;
            stateHint: string;
        };
        contact: {
            clear: string;
            name: string;
            company: string;
            phone: string;
            email: string;
            method: string;
            notesLabel: string;
            notesHint: string;
            remember: string;
            rememberHint: string;
        };
        review: { intro: string };
    };
    list: { title: string; intro: string };
}

export const ORCAMENTO: Record<Locale, OrcamentoContent> = {
    "pt-BR": {
        title: "Orçamento de termometria para silos e armazéns | NB Termometria",
        description:
            "Monte o pedido de orçamento de termometria para silos e armazéns de grãos com a NB Termometria, em Sorriso, MT.",
        schemaName: "Orçamento de termometria para silos e armazéns",
        heading: "Orçamento",
        demo: {
            message: "Nada é enviado à empresa. Os dados ficam só neste navegador.",
            popup: "Esta página mostra como seria o orçamento do site. Nenhum pedido é enviado: ele fica salvo só neste navegador.",
        },
        intro: "Responda em poucos passos para montar o pedido. Quanto mais detalhes, mais preciso é o dimensionamento do sistema de termometria.",
        noscript: {
            before: "Para criar o orçamento, ative o JavaScript no navegador. Se preferir, fale com a empresa pela página de ",
            after: ".",
        },
        form: {
            title: "Novo orçamento",
            required: "Campos marcados com * são obrigatórios.",
            optional: "(opcional)",
            select: "Selecione...",
            stepHeading: "Passo {step} de {total}: {title}",
            request: {
                legend: "Tipo de pedido",
                other: "Descreva o que você precisa",
                productsLegend: "Produtos de interesse",
                productsHint: "Marque quantos quiser. Se ainda não sabe, deixe em branco.",
            },
            unit: {
                legend: "Tipo de unidade armazenadora",
                other: "Descreva o tipo de unidade",
                countLabel: "Quantidade de unidades",
                countHint: "Quantos silos ou armazéns este pedido inclui. Exemplo: 2",
                capacityLegend: "Capacidade de armazenagem",
                capacityHint:
                    "Capacidade de cada unidade, não a soma de todas. Se não souber, deixe em branco.",
                capacityValueLabel: "Capacidade de cada unidade",
                capacityValueHint: "Exemplo: 12000",
                capacityUnitLabel: "Medida",
                capacityUnitHint: "Toneladas ou metros cúbicos",
                cityLabel: "Cidade da unidade",
                cityHint: "Exemplo: Sorriso",
                stateLabel: "Estado (UF)",
                stateHint: "Exemplo: MT",
            },
            contact: {
                clear: "Limpar dados salvos",
                name: "Nome",
                company: "Empresa",
                phone: "Telefone com DDD, com ou sem +55",
                email: "E-mail",
                method: "Como prefere ser contatado",
                notesLabel: "Observações",
                notesHint: "Prazos, detalhes da unidade ou qualquer informação que ajude.",
                remember: "Lembrar meus dados neste navegador",
                rememberHint:
                    "Nome, e-mail e telefone ficam salvos só neste aparelho e preenchem também o agendamento. Você pode apagá-los quando quiser.",
            },
            review: { intro: "Confira os dados. Use “Editar” para corrigir qualquer bloco." },
        },
        list: {
            title: "Meus orçamentos",
            intro: "Os orçamentos ficam salvos apenas neste navegador.",
        },
    },
    en: {
        title: "Request a temperature monitoring quote | NB Termometria",
        description:
            "Build your quote request for temperature monitoring in grain silos and warehouses with NB Termometria, in Sorriso, MT, Brazil.",
        schemaName: "Temperature monitoring quote for silos and warehouses",
        heading: "Quote",
        demo: {
            message: "Nothing is sent to the company. The data stays only in this browser.",
            popup: "This page shows what the site's quote request would look like. No request is sent: it is saved only in this browser.",
        },
        intro: "Complete a few steps to build your request. The more details you give, the more accurate the sizing of the temperature monitoring system will be.",
        noscript: {
            before: "To create a quote, turn on JavaScript in your browser. If you prefer, contact the company through the ",
            after: " page.",
        },
        form: {
            title: "New quote",
            required: "Fields marked with * are required.",
            optional: "(optional)",
            select: "Select...",
            stepHeading: "Step {step} of {total}: {title}",
            request: {
                legend: "Type of request",
                other: "Describe what you need",
                productsLegend: "Products of interest",
                productsHint:
                    "Select as many as you like. If you're not sure yet, leave them all unchecked.",
            },
            unit: {
                legend: "Type of storage unit",
                other: "Describe the type of unit",
                countLabel: "Number of units",
                countHint: "How many silos or warehouses this request includes. Example: 2",
                capacityLegend: "Storage capacity",
                capacityHint:
                    "Capacity of each unit, not the total. If you don't know, leave it blank.",
                capacityValueLabel: "Capacity of each unit",
                capacityValueHint: "Example: 12000",
                capacityUnitLabel: "Unit of measure",
                capacityUnitHint: "Metric tons or cubic meters",
                cityLabel: "City of the unit",
                cityHint: "Example: Sorriso",
                stateLabel: "State (abbreviation)",
                stateHint: "Example: MT",
            },
            contact: {
                clear: "Clear saved details",
                name: "Name",
                company: "Company",
                phone: "Phone with area code, with or without +55",
                email: "Email",
                method: "Preferred contact method",
                notesLabel: "Notes",
                notesHint: "Deadlines, details about the unit or any other helpful information.",
                remember: "Remember my details in this browser",
                rememberHint:
                    "Name, email and phone are saved only on this device and also fill in the booking form. You can delete them whenever you like.",
            },
            review: { intro: "Check your details. Use “Edit” to correct any section." },
        },
        list: {
            title: "My quotes",
            intro: "Quotes are saved only in this browser.",
        },
    },
    de: {
        title: "Angebotsanfrage für Temperaturmessung | NB Termometria",
        description:
            "Stellen Sie Ihre Angebotsanfrage für die Temperaturmessung in Getreidesilos und Getreidelagern bei NB Termometria in Sorriso, MT, Brasilien zusammen.",
        schemaName: "Angebot für Temperaturmessung in Silos und Getreidelagern",
        heading: "Angebot anfragen",
        demo: {
            message:
                "Es wird nichts an das Unternehmen gesendet. Die Daten bleiben nur in diesem Browser.",
            popup: "Diese Seite zeigt, wie die Angebotsanfrage der Website aussehen würde. Es wird keine Anfrage gesendet: Sie wird nur in diesem Browser gespeichert.",
        },
        intro: "In wenigen Schritten stellen Sie Ihre Anfrage zusammen. Je mehr Details Sie angeben, desto genauer lässt sich das Temperaturmesssystem auslegen.",
        noscript: {
            before: "Um ein Angebot zu erstellen, aktivieren Sie JavaScript in Ihrem Browser. Alternativ erreichen Sie das Unternehmen über die Seite ",
            after: ".",
        },
        form: {
            title: "Neue Angebotsanfrage",
            required: "Mit * markierte Felder sind Pflichtfelder.",
            optional: "(optional)",
            select: "Auswählen...",
            stepHeading: "Schritt {step} von {total}: {title}",
            request: {
                legend: "Art der Anfrage",
                other: "Beschreiben Sie, was Sie benötigen",
                productsLegend: "Produkte, die Sie interessieren",
                productsHint:
                    "Wählen Sie beliebig viele aus. Wenn Sie es noch nicht wissen, wählen Sie nichts aus.",
            },
            unit: {
                legend: "Art der Lageranlage",
                other: "Beschreiben Sie die Art der Anlage",
                countLabel: "Anzahl der Anlagen",
                countHint: "Wie viele Silos oder Getreidelager diese Anfrage umfasst. Beispiel: 2",
                capacityLegend: "Lagerkapazität",
                capacityHint:
                    "Kapazität jeder einzelnen Anlage, nicht die Summe aller. Wenn Sie es nicht wissen, lassen Sie das Feld leer.",
                capacityValueLabel: "Kapazität jeder Anlage",
                capacityValueHint: "Beispiel: 12000",
                capacityUnitLabel: "Maßeinheit",
                capacityUnitHint: "Tonnen oder Kubikmeter",
                cityLabel: "Stadt der Anlage",
                cityHint: "Beispiel: Sorriso",
                stateLabel: "Bundesstaat (Kürzel)",
                stateHint: "Beispiel: MT",
            },
            contact: {
                clear: "Gespeicherte Daten löschen",
                name: "Name",
                company: "Unternehmen",
                phone: "Telefonnummer mit Vorwahl, mit oder ohne +55",
                email: "E-Mail",
                method: "Bevorzugte Kontaktart",
                notesLabel: "Anmerkungen",
                notesHint: "Fristen, Details zur Anlage oder weitere hilfreiche Angaben.",
                remember: "Meine Daten in diesem Browser merken",
                rememberHint:
                    "Name, E-Mail und Telefonnummer werden nur auf diesem Gerät gespeichert und füllen auch das Terminformular aus. Sie können sie jederzeit löschen.",
            },
            review: {
                intro: "Prüfen Sie Ihre Angaben. Mit „Bearbeiten“ korrigieren Sie jeden Abschnitt.",
            },
        },
        list: {
            title: "Meine Angebote",
            intro: "Die Angebote werden nur in diesem Browser gespeichert.",
        },
    },
};
