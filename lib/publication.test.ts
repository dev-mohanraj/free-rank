import { expect, it } from "vitest";
import { allowed, changeSchema, draftSchema } from "./publication";

const selections = ["a", "b"].map(key => ({ identity: key.repeat(64), previousId: 1 }));

it("permits bulk approval but requires individual publication and unique selections", () => {
  expect(changeSchema.safeParse({ action: "Approved", selections }).success).toBe(true);
  expect(changeSchema.safeParse({ action: "Published", selections }).success).toBe(false);
  expect(changeSchema.safeParse({ action: "Approved", selections: [selections[0], selections[0]] }).success).toBe(false);
});

it("requires current approval, eligibility and a separate withdrawal before editing", () => {
  expect(allowed("Approved", "Published", true)).toBe(true);
  expect(allowed("Approved", "Published", false)).toBe(false);
  expect(allowed("Held", "Published", true)).toBe(false);
  expect(allowed("Pending", "Published", true)).toBe(false);
  expect(allowed("Archived", "Approved", true)).toBe(false);
  expect(allowed("Published", "Edited", true)).toBe(false);
  expect(allowed("Published", "Unpublished", false)).toBe(true);
});

it("rejects unsafe source URLs and slugs", () => {
  expect(draftSchema.shape.source.safeParse("https://user:secret@example.org").success).toBe(false);
  expect(draftSchema.shape.source.safeParse("javascript:void(0)").success).toBe(false);
  expect(draftSchema.shape.slug.safeParse("../admin").success).toBe(false);
});
