import type { Locale } from "../locales.ts";

export interface AgendamentoContent {
    title: string;
    description: string;
    schemaName: string;
    heading: string;
    demo: { message: string; popup: string };
    intro: string;
    noscript: string;
    form: {
        title: string;
        required: string;
        clear: string;
        name: string;
        email: string;
        phone: string;
        service: string;
        date: string;
        time: string;
        notes: string;
        remember: string;
        rememberHint: string;
        submit: string;
    };
    list: { title: string; intro: string };
}

export const AGENDAMENTO: Record<Locale, AgendamentoContent> = {
    "pt-BR": {
        title: "Agendamento de instalação e assistência | NB Termometria",
        description:
            "Agende instalação ou assistência técnica em termometria para silos e armazéns de grãos com a NB Termometria, em Sorriso, MT.",
        schemaName: "Agendamento de instalação e assistência técnica",
        heading: "Agendamento",
        demo: {
            message: "Nada é enviado à empresa. Os dados ficam só neste navegador.",
            popup: "Esta página mostra como seria o agendamento do site. Nenhum agendamento é enviado: ele fica salvo só neste navegador.",
        },
        intro: "Agende a instalação ou a assistência técnica. Atendemos de segunda a sexta, das 07h às 11h e das 13h às 17h.",
        noscript: "Para agendar, ative o JavaScript no navegador.",
        form: {
            title: "Novo agendamento",
            required: "Campos marcados com * são obrigatórios.",
            clear: "Limpar dados salvos",
            name: "Nome *",
            email: "E-mail *",
            phone: "Telefone com DDD, com ou sem +55 *",
            service: "Tipo de serviço *",
            date: "Data *",
            time: "Horário *",
            notes: "Observações (opcional)",
            remember: "Lembrar meus dados neste navegador",
            rememberHint:
                "Nome, e-mail e telefone ficam salvos só neste aparelho e preenchem também o orçamento. Você pode apagá-los quando quiser.",
            submit: "Agendar",
        },
        list: {
            title: "Meus agendamentos",
            intro: "Os agendamentos ficam salvos apenas neste navegador.",
        },
    },
    en: {
        title: "Book installation or technical support | NB Termometria",
        description:
            "Book installation or technical support for temperature monitoring in grain silos and warehouses with NB Termometria, in Sorriso, MT, Brazil.",
        schemaName: "Installation and technical support booking",
        heading: "Scheduling",
        demo: {
            message: "Nothing is sent to the company. The data stays only in this browser.",
            popup: "This page shows what the site's booking would look like. No booking is sent: it is saved only in this browser.",
        },
        intro: "Book an installation or technical support. We are open Monday to Friday, 7:00 a.m. to 11:00 a.m. and 1:00 p.m. to 5:00 p.m.",
        noscript: "To book, turn on JavaScript in your browser.",
        form: {
            title: "New booking",
            required: "Fields marked with * are required.",
            clear: "Clear saved details",
            name: "Name *",
            email: "Email *",
            phone: "Phone with area code, with or without +55 *",
            service: "Type of service *",
            date: "Date *",
            time: "Time *",
            notes: "Notes (optional)",
            remember: "Remember my details in this browser",
            rememberHint:
                "Name, email and phone are saved only on this device and also fill in the quote form. You can delete them whenever you like.",
            submit: "Book",
        },
        list: {
            title: "My bookings",
            intro: "Bookings are saved only in this browser.",
        },
    },
    de: {
        title: "Termin für Installation und Kundendienst buchen | NB Termometria",
        description:
            "Buchen Sie Installation oder technischen Kundendienst für die Temperaturmessung in Getreidesilos und Getreidelagern bei NB Termometria in Sorriso, MT, Brasilien.",
        schemaName: "Terminbuchung für Installation und technischen Kundendienst",
        heading: "Termin buchen",
        demo: {
            message:
                "Es wird nichts an das Unternehmen gesendet. Die Daten bleiben nur in diesem Browser.",
            popup: "Diese Seite zeigt, wie die Terminbuchung der Website aussehen würde. Es wird kein Termin gesendet: Er wird nur in diesem Browser gespeichert.",
        },
        intro: "Buchen Sie eine Installation oder den technischen Kundendienst. Wir sind von Montag bis Freitag von 7:00 bis 11:00 Uhr und von 13:00 bis 17:00 Uhr für Sie da.",
        noscript: "Um einen Termin zu buchen, aktivieren Sie JavaScript in Ihrem Browser.",
        form: {
            title: "Neue Terminbuchung",
            required: "Mit * markierte Felder sind Pflichtfelder.",
            clear: "Gespeicherte Daten löschen",
            name: "Name *",
            email: "E-Mail *",
            phone: "Telefonnummer mit Vorwahl, mit oder ohne +55 *",
            service: "Art der Leistung *",
            date: "Datum *",
            time: "Uhrzeit *",
            notes: "Anmerkungen (optional)",
            remember: "Meine Daten in diesem Browser merken",
            rememberHint:
                "Name, E-Mail und Telefonnummer werden nur auf diesem Gerät gespeichert und füllen auch das Angebotsformular aus. Sie können sie jederzeit löschen.",
            submit: "Termin buchen",
        },
        list: {
            title: "Meine Termine",
            intro: "Die Termine werden nur in diesem Browser gespeichert.",
        },
    },
};
