import { test, expect } from "@playwright/test";

test.describe("Free stack planner", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/calculator");
  });

  test("starts with an honest empty state", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "See what you could replace" })).toBeVisible();
    await expect(page.getByRole("main").getByRole("status")).toContainText("Select a subscription");
    await expect(page.getByRole("button", { name: /Review free matches/ })).toBeDisabled();
  });

  test("shows potential savings and catalog matches", async ({ page }) => {
    await page.getByRole("checkbox", { name: /Cursor Pro/ }).check();
    await page.getByRole("button", { name: /Review free matches/ }).click();
    await expect(page.getByText("$240 potential annual savings")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Qwen2.5-Coder 32B" })).toBeVisible();
    await expect(page.getByText("Check limits and rights on the detail page before switching.").first()).toBeVisible();
  });

  test("keeps unmatched subscriptions separate", async ({ page }) => {
    await page.getByRole("checkbox", { name: /ElevenLabs/ }).check();
    await page.getByRole("button", { name: /Review free matches/ }).click();
    await expect(page.getByText("No verified catalog match yet.")).toBeVisible();
    await expect(page.getByText("$0 potential annual savings")).toBeVisible();
  });

  test("supports local hosting as a constraint", async ({ page }) => {
    await page.getByRole("checkbox", { name: /Midjourney/ }).check();
    await page.getByRole("button", { name: "Run it locally" }).click();
    await page.getByRole("button", { name: /Review free matches/ }).click();
    await expect(page.getByText("Catalog matches", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Stable Diffusion XL (SDXL)" })).toBeVisible();
  });
});

test("restores a shared selection and excludes unverified commercial rights", async ({ page }) => {
  await page.goto("/calculator?tools=midjourney,unknown,midjourney&hosting=local&commercial=1");
  await expect(page.getByRole("button", { name: "Run it locally" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("1 selected")).toBeVisible();
  await expect(page.getByText("$0 potential annual savings")).toBeVisible();
  await expect(page.getByText("Rights unverified", { exact: true })).toBeVisible();
  await page.getByRole("checkbox", { name: /Commercial use matters/ }).uncheck();
  await expect(page.getByText("$120 potential annual savings")).toBeVisible();
});

test("an empty catalog hides preset subscriptions and savings estimates", async ({ page }) => {
  await page.goto("/calculator?scenario=empty");
  await expect(page.getByRole("main").getByRole("status")).toContainText("No published entries yet");
  await expect(page.getByRole("checkbox", { name: /Cursor Pro/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Review free matches/ })).toHaveCount(0);
});
