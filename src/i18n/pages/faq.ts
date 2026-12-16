import type { Locale } from "../locales.ts";

export interface FaqContent {
    title: string;
    description: string;
    schemaName: string;
    heading: string;
    demo: {
        message: string;
        popup: string;
    };
    listTitle: string;
}

export const FAQ: Record<Locale, FaqContent> = {
    "pt-BR": {
        title: "Perguntas frequentes | NB Termometria",
        description:
            "Página de demonstração do FAQ da NB Termometria: estrutura de perguntas e respostas com texto de exemplo, enquanto o site oficial não tem um FAQ.",
        schemaName: "Perguntas frequentes",
        heading: "Perguntas frequentes",
        demo: {
            message: "Perguntas e respostas de exemplo (Lorem Ipsum).",
            popup: "Esta página mostra como seria o FAQ do site. As perguntas e respostas são texto de exemplo (Lorem Ipsum).",
        },
        listTitle: "Perguntas",
    },
    en: {
        title: "Frequently asked questions | NB Termometria",
        description:
            "Demo page of the NB Termometria FAQ: a question-and-answer layout with sample text, since the official website has no FAQ.",
        schemaName: "Frequently asked questions",
        heading: "Frequently asked questions",
        demo: {
            message: "Sample questions and answers (Lorem Ipsum).",
            popup: "This page shows what the site's FAQ would look like. The questions and answers are sample text (Lorem Ipsum).",
        },
        listTitle: "Questions",
    },
    de: {
        title: "Häufig gestellte Fragen | NB Termometria",
        description:
            "Demoseite der FAQ von NB Termometria: Aufbau von Fragen und Antworten mit Beispieltext, solange die offizielle Website keine FAQ hat.",
        schemaName: "Häufig gestellte Fragen",
        heading: "Häufig gestellte Fragen",
        demo: {
            message: "Beispielfragen und -antworten (Lorem Ipsum).",
            popup: "Diese Seite zeigt, wie die FAQ der Website aussehen würden. Die Fragen und Antworten sind Beispieltext (Lorem Ipsum).",
        },
        listTitle: "Fragen",
    },
};
