import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("reads the report and scoring methodology without scripts", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Read the catalog report/ }).click();
  await expect(page).toHaveURL(/\/state$/);
  await expect(page.getByText(/Demo report/)).toBeVisible();
  await expect(page.getByRole("table")).toContainText("Downloadable");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator("h1")).toHaveCount(1);
  await page.getByRole("link", { name: /How Free Score works/ }).click();
  await expect(page).toHaveURL(/\/methodology$/);
  await expect(page.getByRole("table")).toContainText("35%");
  await expect(page.getByRole("table")).toContainText("41%");
  await expect(page.getByText(/12:00 UTC/)).toBeVisible();
});

test("report drill-down applies hosting and empty reports hide totals", async ({ page }) => {
  await page.goto("/state");
  await page.getByRole("link", { name: "Downloadable" }).click();
  await expect(page).toHaveURL(/leaderboard\?hosting=downloadable/);
  await expect(page.locator('select[name="hosting"]')).toHaveValue("downloadable");
  await page.goto("/state?scenario=empty");
  await expect(page.getByText(/No published entries yet/)).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
});
