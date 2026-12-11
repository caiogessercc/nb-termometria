import { expect, test } from "@playwright/test";

test("o header tem camada própria na transição entre páginas", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");

    await expect(page.locator("header.header")).toHaveCSS("view-transition-name", "site-header");
});

test("sem transição quando o sistema pede movimento reduzido", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    await expect(page.locator("header.header")).toHaveCSS("view-transition-name", "none");
});
