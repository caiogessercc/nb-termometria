import type { ScriptMessages } from "../script-messages.ts";

export const en: ScriptMessages = {
    validation: {
        nameRequired: "Enter your name.",
        nameInvalid: "Enter your name with at least 2 letters.",
        emailRequired: "Enter your email address.",
        emailInvalid: "Enter a valid email address, such as name@example.com.",
        phoneRequired: "Enter the phone number with area code.",
        phoneCountry: "Use the +55 country code, or enter only the area code and the number.",
        phoneInvalid: "Enter a valid phone number, such as (99) 99999-9999 or +55 (99) 99999-9999.",
        notesTooLong: "Notes can be up to {max} characters long.",
        subjectInvalid: "Choose a subject.",
        messageRequired: "Write your message.",
        messageTooShort: "Write at least {min} characters.",
        messageTooLong: "The message can be up to {max} characters long.",
    },
    dialog: {
        newTabHint: "(opens in a new tab)",
        close: "Close",
        officialContact: "Go to the official contact page",
        officialNotice:
            "This site is an academic project and nothing is sent to the company. To contact NB Termometria directly, call {label}: {number}, or visit the contact page on the official website.",
        salesLabel: "sales",
    },
    demo: {
        label: "Demo:",
        title: "Demo page",
    },
    contact: {
        validatedTitle: "Message validated",
        validatedSummary: "The form fields were checked, but the message was not sent.",
    },
};
