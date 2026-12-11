import { expect, test } from "vitest";
import {
    validateContactField,
    validateContactForm,
    validateMessage,
    validateOptionalPhone,
    validateSubject,
} from "../src/scripts/utils/validators.ts";
import type { ContactField } from "../src/scripts/utils/validators.ts";

const VALID_FORM = {
    nome: "Maria Silva",
    email: "maria@exemplo.com",
    telefone: "",
    assunto: "duvidas",
    mensagem: "Gostaria de saber mais sobre os produtos.",
} as const satisfies Record<ContactField, string>;

test("formulário de contato válido não tem erros", () => {
    expect(validateContactForm(VALID_FORM)).toStrictEqual({});
});

test("telefone é opcional, mas se preenchido precisa ser válido", () => {
    expect(validateOptionalPhone("")).toBe("");
    expect(validateOptionalPhone("(66) 98467-5119")).toBe("");
    expect(validateOptionalPhone("+55 (66) 98467-5119")).toBe("");
    expect(validateOptionalPhone("(66) 9846")).not.toBe("");
});

test("assunto precisa ser uma das opções", () => {
    expect(validateSubject("sugestoes")).toBe("");
    expect(validateSubject("")).not.toBe("");
    expect(validateSubject("invalido")).not.toBe("");
});

test("mensagem: obrigatória, mínimo e máximo", () => {
    expect(validateMessage("   ")).not.toBe("");
    expect(validateMessage("oi")).not.toBe("");
    expect(validateMessage("Mensagem com tamanho adequado.")).toBe("");
    expect(validateMessage("a".repeat(1001))).not.toBe("");
    expect(validateMessage("a".repeat(1000))).toBe("");
});

test("validateContactForm devolve só os campos com erro", () => {
    const errors = validateContactForm({
        ...VALID_FORM,
        nome: "",
        email: "sem-arroba",
        assunto: "",
    });
    expect(Object.keys(errors).sort()).toStrictEqual(["assunto", "email", "nome"]);
});

test("campo desconhecido não gera erro", () => {
    expect(validateContactField("outro-campo", "")).toBe("");
});
