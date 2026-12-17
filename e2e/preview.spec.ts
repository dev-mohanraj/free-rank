import { expect, test } from "@playwright/test";

test("development review separates tool plans from model candidates", async ({ page }) => {
  const response = await page.goto("/preview");
  expect(response?.status()).toBe(200);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const entries = page.getByRole("listitem");
  await expect(entries.filter({ hasText: "Cursor" })).toContainText("Needs verification");
  for (const name of ["Grok", "Claude"]) {
    await expect(entries.filter({ hasText: name }).filter({ hasText: "Free app plan" })).toHaveCount(1);
  }
  await expect(entries.filter({ hasText: "Gemini API" })).toContainText("Free API tier");
  await expect(entries.filter({ hasText: "Flint 1.1" })).toContainText("recursive/flint-v1.1:free");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
