import { expect, test } from "@playwright/test";

test("entity shows evidence, uncertainty and a comparison link", async ({ page }) => {
  await page.goto("/models/qwen2.5-coder-32b");
  await expect(page.locator("h1")).toHaveText("Qwen2.5-Coder 32B");
  await expect(page.getByText(/HumanEval/)).toBeVisible();
  await expect(page.getByText("Unverified").first()).toBeVisible();
  await expect(page.locator('main a[href="/compare?q=qwen2.5-coder-32b"]')).toBeVisible();
});

test("a missing model returns 404", async ({ request }) => {
  expect((await request.get("/models/unknown-test-model")).status()).toBe(404);
});

test("changes separate demo catalog snapshots from verified events", async ({ page }) => {
  await page.goto("/changes");
  await expect(page.getByText(/Demo data from FreeRank/)).toBeVisible();
  await expect(page.getByText(/No verified free-tier changes/)).toBeVisible();
  await page.goto("/changes?scenario=empty");
  await expect(page.getByText(/Demo data from FreeRank/)).toHaveCount(0);
});
