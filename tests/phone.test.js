import { expect, test } from "vitest";
import { formatPhone, validatePhone, isValidPhone, toE164 } from "../src/scripts/utils/phone.ts";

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
    steps.forEach((input, index) => expect(formatPhone(input)).toBe(expected[index]));
});

test("formata fixo com 4-4", () => {
    expect(formatPhone("6620132800")).toBe("(66) 2013-2800");
});

test("formata com +55", () => {
    expect(formatPhone("+")).toBe("+");
    expect(formatPhone("+5")).toBe("+5");
    expect(formatPhone("+55")).toBe("+55");
    expect(formatPhone("+556")).toBe("+55 (6");
    expect(formatPhone("+5566")).toBe("+55 (66");
    expect(formatPhone("+55669")).toBe("+55 (66) 9");
    expect(formatPhone("+5566984675119")).toBe("+55 (66) 98467-5119");
    expect(formatPhone("+556620132800")).toBe("+55 (66) 2013-2800");
});

test("normaliza formatos de autocomplete", () => {
    expect(formatPhone("5566984675119")).toBe("+55 (66) 98467-5119");
    expect(formatPhone("+55 66 98467-5119")).toBe("+55 (66) 98467-5119");
    expect(formatPhone("(66) 98467-5119")).toBe("(66) 98467-5119");
    expect(formatPhone("66 98467 5119")).toBe("(66) 98467-5119");
});

test("DDD 55 sem código do país continua nacional", () => {
    expect(formatPhone("55999998888")).toBe("(55) 99999-8888");
});

test("ignora dígitos excedentes", () => {
    expect(formatPhone("669846751199999")).toBe("(66) 98467-5119");
    expect(formatPhone("+5566984675119999")).toBe("+55 (66) 98467-5119");
});

test("é idempotente", () => {
    for (const value of ["", "+", "(6", "+55 (66) 9", "(66) 98467-5119", "+55 (66) 2013-2800"]) {
        expect(formatPhone(formatPhone(value))).toBe(formatPhone(value));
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
        expect(validatePhone(value, { required: true })).toBe("");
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
        expect(validatePhone(value, { required: true })).not.toBe("");
    }
    expect(isValidPhone("")).toBe(false);
});

test("campo opcional vazio é válido", () => {
    expect(validatePhone("", { required: false })).toBe("");
    expect(validatePhone("+", { required: false })).toBe("");
});

test("converte para E.164", () => {
    expect(toE164("(66) 98467-5119")).toBe("+5566984675119");
    expect(toE164("+55 (66) 98467-5119")).toBe("+5566984675119");
});
