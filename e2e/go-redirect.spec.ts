import { test, expect } from "@playwright/test";

const OPENROUTER_OFFER_ID = "a31032f7-ad0b-4b07-a484-0c959cac10d1";

test.describe("/go/[offerId] redirect", () => {
  test("redirects to OpenRouter for valid offer", async ({ page }) => {
    // Navigate and verify final destination
    await page.goto(`/go/${OPENROUTER_OFFER_ID}`, { waitUntil: "domcontentloaded", timeout: 15000 });
    await expect(page).toHaveURL(/openrouter\.ai/);
  });

  test("returns 404 for invalid offer ID", async ({ page }) => {
    const response = await page.goto("/go/invalid-id", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(404);
  });

  test("redirects to correct host for valid offer", async ({ page }) => {
    await page.goto(`/go/${OPENROUTER_OFFER_ID}`, { waitUntil: "domcontentloaded", timeout: 15000 });
    await expect(page).toHaveURL(/openrouter\.ai/);
  });
});