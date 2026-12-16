import type { ScriptMessages } from "../script-messages.ts";

export const ptBR: ScriptMessages = {
    validation: {
        nameRequired: "Informe seu nome.",
        nameInvalid: "Digite seu nome com pelo menos 2 letras.",
        emailRequired: "Informe seu e-mail.",
        emailInvalid: "Digite um e-mail válido, como nome@exemplo.com.",
        phoneRequired: "Informe o telefone com DDD.",
        phoneCountry: "Use o código +55 ou digite apenas o DDD e o número.",
        phoneInvalid: "Informe um telefone válido, como (99) 99999-9999 ou +55 (99) 99999-9999.",
        notesTooLong: "As observações podem ter até {max} caracteres.",
        subjectInvalid: "Escolha um assunto.",
        messageRequired: "Escreva sua mensagem.",
        messageTooShort: "Escreva pelo menos {min} caracteres.",
        messageTooLong: "A mensagem pode ter até {max} caracteres.",
    },
    dialog: {
        newTabHint: "(abre em nova aba)",
        close: "Fechar",
        officialContact: "Ir ao contato oficial",
        officialNotice:
            "Este site é um projeto acadêmico e nada é enviado à empresa. Para falar com a NB Termometria de verdade, ligue para {label}: {number}, ou acesse a página de contato do site oficial.",
        salesLabel: "vendas",
    },
    demo: {
        label: "Demonstração:",
        title: "Página de demonstração",
    },
    contact: {
        validatedTitle: "Mensagem validada",
        validatedSummary:
            "Os campos do formulário foram conferidos, mas a mensagem não foi enviada.",
    },
};
