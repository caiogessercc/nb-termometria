import { test } from "node:test";
import assert from "node:assert/strict";
import {
    validateContactField,
    validateContactForm,
    validateMessage,
    validateOptionalPhone,
    validateSubject,
} from "../js/utils/validators.js";

const VALID_FORM = Object.freeze({
    nome: "Maria Silva",
    email: "maria@exemplo.com",
    telefone: "",
    assunto: "duvidas",
    mensagem: "Gostaria de saber mais sobre os produtos.",
});

test("formulário de contato válido não tem erros", () => {
    assert.deepEqual(validateContactForm(VALID_FORM), {});
});

test("telefone é opcional, mas se preenchido precisa ser válido", () => {
    assert.equal(validateOptionalPhone(""), "");
    assert.equal(validateOptionalPhone("(66) 98467-5119"), "");
    assert.equal(validateOptionalPhone("+55 (66) 98467-5119"), "");
    assert.notEqual(validateOptionalPhone("(66) 9846"), "");
});

test("assunto precisa ser uma das opções", () => {
    assert.equal(validateSubject("sugestoes"), "");
    assert.notEqual(validateSubject(""), "");
    assert.notEqual(validateSubject("invalido"), "");
});

test("mensagem: obrigatória, mínimo e máximo", () => {
    assert.notEqual(validateMessage("   "), "");
    assert.notEqual(validateMessage("oi"), "");
    assert.equal(validateMessage("Mensagem com tamanho adequado."), "");
    assert.notEqual(validateMessage("a".repeat(1001)), "");
    assert.equal(validateMessage("a".repeat(1000)), "");
});

test("validateContactForm devolve só os campos com erro", () => {
    const errors = validateContactForm({
        ...VALID_FORM,
        nome: "",
        email: "sem-arroba",
        assunto: "",
    });
    assert.deepEqual(Object.keys(errors).sort(), ["assunto", "email", "nome"]);
});

test("campo desconhecido não gera erro", () => {
    assert.equal(validateContactField("outro-campo", ""), "");
});
