import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("compare two published entries without scripts", async ({ page }) => {
  await page.goto("/compare?q=qwen2.5-coder-32b");
  await expect(page.getByLabel("First choice")).toHaveValue("qwen2.5-coder-32b");
  await page.getByLabel("Second choice").selectOption("deepseek-coder-v2");
  await page.getByRole("button", { name: "Compare choices" }).click();
  await expect(page.getByRole("table")).toContainText("DeepSeek");
  await page.goto("/compare");
  await page.locator('main a[href^="/compare/"]').first().click();
  await expect(page.getByRole("table")).toBeVisible();
});

test("invalid selections can be corrected and missing pages return 404", async ({ page }) => {
  for (const b of ["qwen2.5-coder-32b", "missing"]) {
    await page.goto(`/compare/result?a=qwen2.5-coder-32b&b=${b}`);
    await expect(page.getByText("Choose two different published entries.")).toBeVisible();
  }
  expect((await page.goto("/compare/unknown"))?.status()).toBe(404);
});
