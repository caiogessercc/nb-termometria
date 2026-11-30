import { test } from "node:test";
import assert from "node:assert/strict";
import {
    formatPhone,
    validatePhone,
    isValidPhone,
    toE164,
} from "../js/utils/phone.js";

test("formata progressivamente sem +55 (celular)", () => {
    const steps = [
        "6",
        "66",
        "669",
        "6698",
        "66984",
        "669846",
        "6698467",
        "66984675",
        "669846751",
        "6698467511",
        "66984675119",
    ];
    const expected = [
        "(6",
        "(66",
        "(66) 9",
        "(66) 98",
        "(66) 984",
        "(66) 9846",
        "(66) 98467",
        "(66) 98467-5",
        "(66) 98467-51",
        "(66) 98467-511",
        "(66) 98467-5119",
    ];
    steps.forEach((input, index) =>
        assert.equal(formatPhone(input), expected[index]),
    );
});

test("formata fixo com 4-4", () => {
    assert.equal(formatPhone("6620132800"), "(66) 2013-2800");
});

test("formata com +55", () => {
    assert.equal(formatPhone("+"), "+");
    assert.equal(formatPhone("+5"), "+5");
    assert.equal(formatPhone("+55"), "+55");
    assert.equal(formatPhone("+556"), "+55 (6");
    assert.equal(formatPhone("+5566"), "+55 (66");
    assert.equal(formatPhone("+55669"), "+55 (66) 9");
    assert.equal(formatPhone("+5566984675119"), "+55 (66) 98467-5119");
    assert.equal(formatPhone("+556620132800"), "+55 (66) 2013-2800");
});

test("normaliza formatos de autocomplete", () => {
    assert.equal(formatPhone("5566984675119"), "+55 (66) 98467-5119");
    assert.equal(formatPhone("+55 66 98467-5119"), "+55 (66) 98467-5119");
    assert.equal(formatPhone("(66) 98467-5119"), "(66) 98467-5119");
    assert.equal(formatPhone("66 98467 5119"), "(66) 98467-5119");
});

test("DDD 55 sem código do país continua nacional", () => {
    assert.equal(formatPhone("55999998888"), "(55) 99999-8888");
});

test("ignora dígitos excedentes", () => {
    assert.equal(formatPhone("669846751199999"), "(66) 98467-5119");
    assert.equal(formatPhone("+5566984675119999"), "+55 (66) 98467-5119");
});

test("é idempotente", () => {
    for (const value of [
        "",
        "+",
        "(6",
        "+55 (66) 9",
        "(66) 98467-5119",
        "+55 (66) 2013-2800",
    ]) {
        assert.equal(formatPhone(formatPhone(value)), formatPhone(value));
    }
});

test("valida números corretos com e sem +55", () => {
    for (const value of [
        "(66) 98467-5119",
        "+55 (66) 98467-5119",
        "(66) 2013-2800",
        "+55 (66) 2013-2800",
        "66984675119",
    ]) {
        assert.equal(validatePhone(value, { required: true }), "");
    }
});

test("rejeita números inválidos", () => {
    for (const value of [
        "(66) 9846-7511",
        "(66) 1234-5678",
        "(06) 98467-5119",
        "(66) 98467-51",
        "+1 (66) 98467-5119",
    ]) {
        assert.notEqual(validatePhone(value, { required: true }), "");
    }
    assert.equal(isValidPhone(""), false);
});

test("campo opcional vazio é válido", () => {
    assert.equal(validatePhone("", { required: false }), "");
    assert.equal(validatePhone("+", { required: false }), "");
});

test("converte para E.164", () => {
    assert.equal(toE164("(66) 98467-5119"), "+5566984675119");
    assert.equal(toE164("+55 (66) 98467-5119"), "+5566984675119");
});
