import { test, expect } from "@playwright/test";

test("links de telefone não quebram de linha", async ({ page }) => {
    await page.goto("/contato/");
    await expect(page.locator('a[href^="tel:"]').first()).toBeVisible();

    const links = await page.locator('a[href^="tel:"]').all();
    expect(links.length).toBeGreaterThanOrEqual(4);

    for (const link of links) {
        await expect(link).toHaveCSS("white-space", "nowrap");
    }
});
