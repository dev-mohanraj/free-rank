import { test, expect } from "@playwright/test";

test("uses a temporary redirect to the allowed vendor", async ({ request }) => {
  const response = await request.get("/go/a31032f7-ad0b-4b07-a484-0c959cac10d1", { maxRedirects: 0 });
  expect(response.status()).toBe(302);
  expect(new URL(response.headers().location).hostname).toBe("openrouter.ai");
});

test("an unknown offer never redirects", async ({ request }) => {
  const response = await request.get("/go/invalid-id", { maxRedirects: 0 });
  expect(response.status()).toBe(404);
  expect(response.headers().location).toBeUndefined();
});
