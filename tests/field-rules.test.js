import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePhone } from "../js/booking/field-rules.js";

test("telefone do agendamento aceita com e sem +55", () => {
    for (const value of [
        "(66) 98467-5119",
        "66984675119",
        "(66) 2013-2800",
        "+55 (66) 98467-5119",
        "+5566984675119",
    ]) {
        assert.equal(validatePhone(value), "");
    }
});

test("telefone do agendamento é obrigatório e rejeita valores inválidos", () => {
    for (const value of [
        "",
        "   ",
        "(66) 98467-51",
        "+1 (66) 98467-5119",
        "(06) 98467-5119",
    ]) {
        assert.notEqual(validatePhone(value), "");
    }
});
