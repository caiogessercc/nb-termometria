import type { Locale } from "../locales.ts";

export type SubjectKey = "duvidas" | "sugestoes" | "reclamacoes" | "outro";

export interface ContatoContent {
    title: string;
    description: string;
    schemaName: string;
    heading: string;
    info: {
        title: string;
        hoursLabel: string;
        hours: string;
        sales: string;
        office: string;
        email: string;
    };
    form: {
        title: string;
        required: string;
        name: string;
        email: string;
        phone: string;
        subject: string;
        subjectPlaceholder: string;
        subjectOptions: Record<SubjectKey, string>;
        message: string;
        submit: string;
    };
}

export const CONTATO: Record<Locale, ContatoContent> = {
    "pt-BR": {
        title: "Contato | NB Termometria em Sorriso, MT",
        description:
            "Fale com a NB Termometria: vendas (66) 98467-5119, escritório (66) 2013-2800 e vendas@nbtermometria.com.br. Avenida Mario Raiter, 2580, Sorriso, MT.",
        schemaName: "Contato",
        heading: "Contato",
        info: {
            title: "Informações",
            hoursLabel: "Horário de funcionamento",
            hours: "Segunda a sexta, das 07h às 11h e das 13h às 17h",
            sales: "Vendas",
            office: "Escritório",
            email: "E-mail",
        },
        form: {
            title: "Entre em contato",
            required: "Campos marcados com * são obrigatórios.",
            name: "Nome *",
            email: "E-mail *",
            phone: "Telefone com DDD, com ou sem +55 (opcional)",
            subject: "Assunto *",
            subjectPlaceholder: "Selecione...",
            subjectOptions: {
                duvidas: "Dúvidas",
                sugestoes: "Sugestões",
                reclamacoes: "Reclamações",
                outro: "Outro",
            },
            message: "Mensagem *",
            submit: "Enviar",
        },
    },
    en: {
        title: "Contact | NB Termometria in Sorriso, MT",
        description:
            "Contact NB Termometria: sales (66) 98467-5119, office (66) 2013-2800 and vendas@nbtermometria.com.br. Avenida Mario Raiter, 2580, Sorriso, MT, Brazil.",
        schemaName: "Contact",
        heading: "Contact",
        info: {
            title: "Information",
            hoursLabel: "Business hours",
            hours: "Monday to Friday, 7:00 a.m. to 11:00 a.m. and 1:00 p.m. to 5:00 p.m.",
            sales: "Sales",
            office: "Office",
            email: "Email",
        },
        form: {
            title: "Get in touch",
            required: "Fields marked with * are required.",
            name: "Name *",
            email: "Email *",
            phone: "Phone with area code, with or without +55 (optional)",
            subject: "Subject *",
            subjectPlaceholder: "Select...",
            subjectOptions: {
                duvidas: "Questions",
                sugestoes: "Suggestions",
                reclamacoes: "Complaints",
                outro: "Other",
            },
            message: "Message *",
            submit: "Send",
        },
    },
    de: {
        title: "Kontakt | NB Termometria in Sorriso, MT",
        description:
            "Kontaktieren Sie NB Termometria: Vertrieb (66) 98467-5119, Büro (66) 2013-2800 und vendas@nbtermometria.com.br. Avenida Mario Raiter, 2580, Sorriso, MT, Brasilien.",
        schemaName: "Kontakt",
        heading: "Kontakt",
        info: {
            title: "Informationen",
            hoursLabel: "Öffnungszeiten",
            hours: "Montag bis Freitag, 7:00 bis 11:00 Uhr und 13:00 bis 17:00 Uhr",
            sales: "Vertrieb",
            office: "Büro",
            email: "E-Mail",
        },
        form: {
            title: "Kontakt aufnehmen",
            required: "Mit * markierte Felder sind Pflichtfelder.",
            name: "Name *",
            email: "E-Mail *",
            phone: "Telefonnummer mit Vorwahl, mit oder ohne +55 (optional)",
            subject: "Betreff *",
            subjectPlaceholder: "Auswählen...",
            subjectOptions: {
                duvidas: "Fragen",
                sugestoes: "Anregungen",
                reclamacoes: "Beschwerden",
                outro: "Sonstiges",
            },
            message: "Nachricht *",
            submit: "Senden",
        },
    },
};
