import { expect, test } from "@playwright/test";

test("anonymous visitors cannot access the editorial queue", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Editorial desk");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByText(/sign-in is not configured|Continue with Google/)).toBeVisible();
  await expect(page.getByText("Shared review queue")).toHaveCount(0);
  await expect(page.getByRole("combobox")).toHaveCount(0);
});
