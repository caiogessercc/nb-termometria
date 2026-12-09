import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { PAGES } from "./pages.js";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/**
 * Resume as violações do axe em um formato curto para a saída do teste.
 * @param {{ id: string, impact?: string | null, nodes: { target: string[] }[] }[]} violations
 * @returns {{ id: string, impact?: string | null, nodes: string[] }[]}
 */
function summarize(violations) {
    return violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.map((node) => node.target.join(" ")),
    }));
}

for (const { name, path } of PAGES) {
    test(`acessibilidade (WCAG AA): ${name}`, async ({ page }) => {
        await page.goto(path);

        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

        expect(summarize(results.violations)).toEqual([]);
    });
}
