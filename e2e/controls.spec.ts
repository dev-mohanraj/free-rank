import { expect, test } from "@playwright/test";

test("theme control stays compact and keeps the choice after reload", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("switch", { name: "Dark theme" });
  await expect(toggle).toBeChecked();
  const size = await toggle.boundingBox();
  expect(size?.width).toBe(size?.height);
  expect(size?.width).toBeLessThanOrEqual(40);
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await page.reload();
  await expect(toggle).not.toBeChecked();
});

test("filters and submit buttons share a height and work without overflow", async ({ page }) => {
  for (const path of ["/leaderboard", "/compare"]) {
    await page.goto(path);
    const form = page.locator("main form").first();
    const heights = await form.locator("select, button, input[type=search]").evaluateAll(
      controls => controls.map(el => el.getBoundingClientRect().height)
    );
    expect(heights.length).toBeGreaterThan(1);
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("calculator fits a narrow phone and gives the name field a full row", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/calculator");
  const name = page.locator(".calculator-custom-form label > input").first();
  await expect(name).toBeVisible();
  expect(await name.evaluate(input => input.clientWidth)).toBeGreaterThan(200);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
