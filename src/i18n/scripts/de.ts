import type { ScriptMessages } from "../script-messages.ts";

export const de: ScriptMessages = {
    validation: {
        nameRequired: "Geben Sie Ihren Namen ein.",
        nameInvalid: "Geben Sie Ihren Namen mit mindestens 2 Buchstaben ein.",
        emailRequired: "Geben Sie Ihre E-Mail-Adresse ein.",
        emailInvalid: "Geben Sie eine gültige E-Mail-Adresse ein, z. B. name@example.com.",
        phoneRequired: "Geben Sie die Telefonnummer mit Vorwahl ein.",
        phoneCountry:
            "Verwenden Sie die Landesvorwahl +55 oder geben Sie nur Vorwahl und Nummer ein.",
        phoneInvalid:
            "Geben Sie eine gültige Telefonnummer ein, z. B. (99) 99999-9999 oder +55 (99) 99999-9999.",
        notesTooLong: "Anmerkungen dürfen höchstens {max} Zeichen lang sein.",
        subjectInvalid: "Wählen Sie einen Betreff aus.",
        messageRequired: "Schreiben Sie Ihre Nachricht.",
        messageTooShort: "Schreiben Sie mindestens {min} Zeichen.",
        messageTooLong: "Die Nachricht darf höchstens {max} Zeichen lang sein.",
    },
    dialog: {
        newTabHint: "(öffnet in einem neuen Tab)",
        close: "Schließen",
        officialContact: "Zur offiziellen Kontaktseite",
        officialNotice:
            "Diese Website ist ein akademisches Projekt, und es wird nichts an das Unternehmen gesendet. Um NB Termometria direkt zu erreichen, rufen Sie den {label} unter {number} an oder besuchen Sie die Kontaktseite der offiziellen Website.",
        salesLabel: "Vertrieb",
    },
    demo: {
        label: "Demonstration:",
        title: "Demoseite",
    },
    contact: {
        validatedTitle: "Nachricht geprüft",
        validatedSummary:
            "Die Formularfelder wurden geprüft, die Nachricht wurde jedoch nicht gesendet.",
    },
};
