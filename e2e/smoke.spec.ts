import { test, expect } from "./fixtures.ts";
import { PAGES } from "./pages.ts";

for (const { name, path } of PAGES) {
    test(`carrega sem erros: ${name}`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
            if (message.type() === "error") {
                errors.push(message.text());
            }
        });

        const response = await page.goto(path);

        expect(response?.ok()).toBe(true);
        await expect(page).toHaveTitle(/\S/);
        await expect(page.locator("h1").first()).toBeVisible();
        expect(errors).toEqual([]);
    });
}
