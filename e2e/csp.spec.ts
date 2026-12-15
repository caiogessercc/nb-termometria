import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.ts";
import { PAGES } from "./pages.ts";

const EXTERNAL_STUB = { status: 200, contentType: "text/html", body: "" };

function readPolicy(headersFile: string): string | undefined {
    const line = headersFile
        .split("\n")
        .map((text) => text.trim())
        .find((text) => text.toLowerCase().startsWith("content-security-policy:"));
    return line?.slice(line.indexOf(":") + 1).trim();
}

const violationsOf = (page: Page): Promise<string[]> =>
    page.evaluate(() => (Reflect.get(globalThis, "__cspViolations") as string[] | undefined) ?? []);

test.beforeEach(async ({ page, request, baseURL }) => {
    const headersFile = await request.get("/_headers");
    expect(headersFile.ok(), "o servidor de prévia precisa servir /_headers").toBe(true);
    const policy = readPolicy(await headersFile.text());
    if (policy === undefined) {
        throw new Error("public/_headers precisa ter uma linha Content-Security-Policy.");
    }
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
            headers["content-security-policy"] = policy;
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
    await page.goto("/contato/");
    const requested = page.waitForRequest((request) =>
        request.url().startsWith("https://www.google.com/maps"),
    );

    await page.locator(".map__load").click();
    await requested;

    expect(await violationsOf(page)).toEqual([]);
});
