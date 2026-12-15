import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures.ts";
import { PAGES } from "./pages.ts";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

type AxeViolations = Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"];

/** Resume as violações do axe em um formato curto para a saída do teste. */
function summarize(violations: AxeViolations) {
    return violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.map((node) => JSON.stringify(node.target)),
    }));
}

for (const { name, path } of PAGES) {
    test(`acessibilidade (WCAG AA): ${name}`, async ({ page }) => {
        await page.goto(path);

        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

        expect(summarize(results.violations)).toEqual([]);
    });
}
