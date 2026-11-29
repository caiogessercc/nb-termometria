import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizePath } from "../js/utils/paths.js";

test("normaliza as variações de URL de uma mesma página", () => {
    assert.equal(normalizePath("/"), "/");
    assert.equal(normalizePath("/index.html"), "/");
    assert.equal(normalizePath("/sobre"), "/sobre/");
    assert.equal(normalizePath("/sobre/"), "/sobre/");
    assert.equal(normalizePath("/sobre/index.html"), "/sobre/");
});

test("mantém arquivos como a página 404", () => {
    assert.equal(normalizePath("/404.html"), "/404.html");
});
