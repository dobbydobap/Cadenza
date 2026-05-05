import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Demo Mode happy path", () => {
  test("landing → demo dashboard → brief → inbox → research", async ({ page }) => {
    // 1) Landing page
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /Google Calendar prepares you/i,
    );
    await expect(page.getByRole("link", { name: /Try Demo Mode/i })).toBeVisible();

    // 2) Enter Demo Mode
    await page.getByRole("link", { name: /Try Demo Mode/i }).click();
    await expect(page).toHaveURL(/\/dashboard\?demo=1/);
    await expect(page.getByRole("heading", { level: 1, name: "Today" })).toBeVisible();

    // Upcoming meetings has at least 1 brief from fixtures
    await expect(page.getByText(/Discovery call — Acme Robotics/i)).toBeVisible();

    // 3) Open the brief
    await page.getByRole("link", { name: /Open brief/i }).first().click();
    await expect(page).toHaveURL(/\/brief\/demo-evt-1\?demo=1/);
    await expect(page.getByText(/Recommended agenda/i)).toBeVisible();
    await expect(page.getByText(/Why now\? — buying signals/i)).toBeVisible();
    // Voice Brief button should be present
    await expect(page.getByRole("link", { name: /Listen to brief/i })).toBeVisible();

    // 4) Inbox
    await page.goto("/inbox?demo=1");
    await expect(page.getByRole("heading", { level: 1, name: "Inbox" })).toBeVisible();
    // At least one thread analysis
    await expect(page.getByText(/Quick question on procurement/i)).toBeVisible();
    // Counterfactual coach toggle exists
    const counterfactualToggle = page
      .getByText(/See what most reps would write/i)
      .first();
    await counterfactualToggle.click();
    await expect(page.getByText(/Why it's bad/i).first()).toBeVisible();

    // 5) Research page
    await page.goto("/research?demo=1");
    await expect(page.getByRole("heading", { level: 1, name: "Prospect research" })).toBeVisible();
    await page.getByLabel(/Research query/i).fill("acme.io");
    await page.getByRole("button", { name: /^Research$/ }).click();
    // Demo path returns the sample dossier instantly
    await expect(page.getByText(/Priya Shah/i).first()).toBeVisible({ timeout: 10_000 });
  });
});

test.describe("Accessibility — axe-core", () => {
  for (const path of ["/", "/dashboard?demo=1", "/inbox?demo=1", "/research?demo=1"]) {
    test(`no detectable WCAG AA violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(results.violations, formatViolations(results.violations)).toEqual([]);
    });
  }
});

function formatViolations(
  violations: { id: string; description: string; nodes: { html: string }[] }[],
): string {
  if (violations.length === 0) return "";
  return (
    "\nAccessibility violations:\n" +
    violations
      .map(
        (v) =>
          `- [${v.id}] ${v.description}\n  ${v.nodes
            .slice(0, 3)
            .map((n) => n.html)
            .join("\n  ")}`,
      )
      .join("\n")
  );
}
