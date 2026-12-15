import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.ts";
import { PAGES } from "./pages.ts";

/** O Playwright roda na raiz do projeto, então este caminho vale para `pnpm test:e2e`. */
const HEADERS_FILE = "public/_headers";
const EXTERNAL_STUB = { status: 200, contentType: "text/html", body: "" };

/** Lê o valor da política enforçada. O Report-Only não entra: o nome é diferente. */
function readPolicy(headersFile: string): string {
    const line = headersFile
        .split("\n")
        .map((text) => text.trim())
        .find((text) => text.toLowerCase().startsWith("content-security-policy:"));
    if (line === undefined) {
        throw new Error(`${HEADERS_FILE} precisa ter uma linha Content-Security-Policy.`);
    }
    return line.slice(line.indexOf(":") + 1).trim();
}

const POLICY = readPolicy(readFileSync(HEADERS_FILE, "utf8"));

const violationsOf = (page: Page): Promise<string[]> =>
    page.evaluate(() => (Reflect.get(globalThis, "__cspViolations") as string[] | undefined) ?? []);

test.beforeEach(async ({ page, baseURL }) => {
    const origin = new URL(baseURL ?? "http://localhost:4173").origin;

    await page.addInitScript(() => {
        const violations: string[] = [];
        Reflect.set(globalThis, "__cspViolations", violations);
        document.addEventListener("securitypolicyviolation", (event) => {
            violations.push(`${event.violatedDirective}: ${event.blockedURI} ${event.sample}`);
        });
    });

    await page.route("**/*", async (route) => {
        if (new URL(route.request().url()).origin !== origin) {
            await route.fulfill(EXTERNAL_STUB);
            return;
        }
        const served = await route.fetch();
        const headers = { ...served.headers() };
        if (route.request().resourceType() === "document") {
            headers["content-security-policy"] = POLICY;
        }
        await route.fulfill({ response: served, headers });
    });
});

for (const { name, path } of PAGES) {
    test(`a CSP não bloqueia nada: ${name}`, async ({ page }) => {
        await page.goto(path);

        await expect(page.locator("html")).toHaveClass(/\bjs\b/);
        expect(await violationsOf(page)).toEqual([]);
    });
}

test("a CSP permite o player do YouTube depois do clique", async ({ page }) => {
    await page.goto("/");
    const requested = page.waitForRequest((request) =>
        request.url().startsWith("https://www.youtube-nocookie.com/embed/"),
    );

    await page.locator(".video__play").click();
    await requested;

    expect(await violationsOf(page)).toEqual([]);
});

test("a CSP permite o mapa do Google depois do clique", async ({ page }) => {
    await page.goto("/");
    const requested = page.waitForRequest((request) =>
        request.url().startsWith("https://www.google.com/maps"),
    );

    await page.locator(".map__load").click();
    await requested;

    expect(await violationsOf(page)).toEqual([]);
});
