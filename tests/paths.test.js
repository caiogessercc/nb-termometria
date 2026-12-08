import { expect, test } from "vitest";
import { normalizePath } from "../js/utils/paths.js";

test("normaliza as variações de URL de uma mesma página", () => {
    expect(normalizePath("/")).toBe("/");
    expect(normalizePath("/index.html")).toBe("/");
    expect(normalizePath("/sobre")).toBe("/sobre/");
    expect(normalizePath("/sobre/")).toBe("/sobre/");
    expect(normalizePath("/sobre/index.html")).toBe("/sobre/");
});

test("mantém arquivos como a página 404", () => {
    expect(normalizePath("/404.html")).toBe("/404.html");
});
