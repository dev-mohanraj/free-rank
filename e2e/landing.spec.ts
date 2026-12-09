import { test, expect } from "@playwright/test";

test.describe("Landing Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("loads with correct title and heading", async ({ page }) => {
    await expect(page).toHaveTitle(/Free AI Models/);
    await expect(page.locator("h1")).toContainText("Replace Paid AI with Free Models");
  });

  test("shows top models section", async ({ page }) => {
    await expect(page.locator("text=Top Free Models Today")).toBeVisible();
  });

  test("navigation links work", async ({ page }) => {
    await page.click('a[href="/leaderboard"]');
    await expect(page).toHaveURL(/.*leaderboard/);
  });

  test("calculator link navigates correctly", async ({ page }) => {
    await page.click('a[href="/calculator"]');
    await expect(page).toHaveURL(/.*calculator/);
  });

  test("category cards are present", async ({ page }) => {
    await expect(page.locator("text=Developer Tools").first()).toBeVisible();
    await expect(page.locator("text=Video Generation").first()).toBeVisible();
    await expect(page.locator("text=Image Generation").first()).toBeVisible();
    await expect(page.locator("text=AI Agents").first()).toBeVisible();
  });
});