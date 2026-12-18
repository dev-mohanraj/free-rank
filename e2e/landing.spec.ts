import { test, expect } from "@playwright/test";

test.describe("Landing Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("loads with correct title and heading", async ({ page }) => {
    await expect(page).toHaveTitle(/Free AI Models/);
    await expect(page.locator("h1")).toHaveText(/The state of\s*free AI/);
  });

  test("offers subscription discovery", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /What are you still paying for/ })).toBeVisible();
  });

  test("navigation links work", async ({ page }) => {
    await page.locator('main a[href="/leaderboard"]').click();
    await expect(page).toHaveURL(/.*leaderboard/);
  });

  test("calculator link navigates correctly", async ({ page }) => {
    await page.getByRole("main").getByRole("link", { name: /Build a free stack/ }).click();
    await expect(page).toHaveURL(/.*calculator/);
  });

  test("category cards are present", async ({ page }) => {
    await expect(page.locator("text=Developer Tools").first()).toBeVisible();
    await expect(page.locator("text=Video Generation").first()).toBeVisible();
    await expect(page.locator("text=Image Generation").first()).toBeVisible();
    await expect(page.locator("text=AI Agents").first()).toBeVisible();
  });
});

test.describe("Server-rendered discovery", () => {
  test.use({ javaScriptEnabled: false });

  test("opens a video entry from the directory", async ({ page }) => {
    await page.goto("/");
    await page.getByText("All categories →").click();
    await page.getByRole("link", { name: /Video Generation/ }).click();
    await page.locator('main a[href^="/models/"]').first().click();
    await expect(page).toHaveURL(/\/models\//);
    expect((await page.goto("/categories/missing-category"))?.status()).toBe(404);
  });

  test("finds replacements and clears empty results", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("searchbox").fill("Cursor");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.locator("main")).toContainText("Qwen2.5-Coder 32B");
    await page.reload();
    await expect(page.getByRole("searchbox")).toHaveValue("Cursor");
    await page.getByRole("searchbox").fill("no-such-match");
    await page.getByRole("button", { name: "Apply" }).click();
    await page.getByText("Clear filters").click();
    await expect(page.getByRole("searchbox")).toHaveValue("");
  });
});

test("demo states and theme work on small screens", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/?scenario=empty");
  await expect(page.getByText("No categories available yet.")).toBeVisible();
  await page.getByRole("switch", { name: "Dark theme" }).click();
  await page.goto("/?scenario=slow", { waitUntil: "commit" });
  await expect(page.getByText("Loading FreeRank…")).toBeVisible();
  await expect(page.getByText("Developer Tools", { exact: false }).first()).toBeVisible();
  await expect(page.getByRole("switch")).not.toBeChecked();
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(360);
});
