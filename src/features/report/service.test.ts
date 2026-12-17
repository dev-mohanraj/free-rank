import { expect, it } from "vitest";
import { categories, entities, providers } from "@/data/seed";
import { getReport } from "./queries";
import { summarizeCatalog } from "./service";

it("counts published entries once across overlapping categories and flags missing providers", () => {
  const entry = { ...entities[0], categoryId: categories[0].id, additionalCategoryIds: [categories[1].id] };
  const report = summarizeCatalog([entry, entry, { ...entities[1], isPublished: false }], categories, []);
  expect(report.total).toBe(1);
  expect(report.categories.map(c => c.count)).toEqual([1, 1]);
  expect(report.hosting.unknown).toBe(1);
});

it("reconciles all access and kind totals against the published catalog", async () => {
  const report = await getReport();
  expect(report).toEqual(summarizeCatalog(entities, categories, providers));
  expect(report.kinds.model + report.kinds.tool).toBe(report.total);
  expect(Object.values(report.hosting).reduce((a, b) => a + b, 0)).toBe(report.total);
});

it("keeps empty and failed report requests isolated", async () => {
  await expect(getReport("empty")).resolves.toMatchObject({ total: 0, categories: [] });
  await expect(getReport("error")).rejects.toThrow("Simulated catalog error");
});
