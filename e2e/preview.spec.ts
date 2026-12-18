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
  for (const name of ["ElevenLabs", "Tavily", "Firecrawl", "Descript", "Grammarly"]) {
    await expect(page.getByRole("heading", { name, exact: true }).first()).toBeVisible();
  }
  await expect(entries.filter({ hasText: "Gemini API" })).toContainText("Free API tier");
  await expect(entries.filter({ hasText: "Flint 1.1" })).toContainText("recursive/flint-v1.1:free");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("editorial decisions persist locally and only approved models export", async ({ page }) => {
  await page.goto("/preview");
  const review = page.getByLabel("Review Flint 1.1", { exact: true });
  await review.selectOption("Held");
  await expect(page.getByText(/1 held/)).toBeVisible();
  await page.reload();
  await expect(review).toHaveValue("Held");
  await review.selectOption("Approved");
  const download = page.getByRole("link", { name: /Export approved models/ });
  await expect(download).toBeVisible();
  const href = await download.getAttribute("href");
  expect(JSON.parse(decodeURIComponent(href?.split(",")[1] ?? ""))).toEqual([
    expect.objectContaining({ slug: "flint-1-1" }),
  ]);
  await review.selectOption("Pending");
  await expect(download).toHaveCount(0);
});
