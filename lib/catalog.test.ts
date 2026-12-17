import { describe, expect, it } from "vitest";
import { categories, entities, providers } from "@/data/seed";
import { filterCatalog, getCategoryCounts } from "./catalog";

describe("published catalog", () => {
  const [first, second] = categories;
  const entry = { ...entities[0], categoryId: first.id, additionalCategoryIds: [second.id] };
  it("counts distinct published IDs even when categories overlap", () => {
    const counts = getCategoryCounts([entry, entry, {...entities[1], isPublished: false}], categories);
    expect(counts.get(first.id)).toBe(1);
    expect(counts.get(second.id)).toBe(1);
    expect(filterCatalog([entry], categories, providers, {}, second).rows).toHaveLength(1);
  });
  it("rejects duplicate or unknown category references", () => {
    expect(() => getCategoryCounts(entities, categories)).not.toThrow();
    for (const id of [first.id, "unknown"]) {
      expect(() => getCategoryCounts([{...entry, additionalCategoryIds: [id]}], categories)).toThrow();
    }
  });
  it("combines provider, task, kind and access filters", () => {
    const find = (q: string) => filterCatalog(entities, categories, providers,
      { q, kind: "model", hosting: "cloud-only" }).rows;
    expect(find("Coding OpenRouter").length).toBeGreaterThan(0);
    expect(find("LangChain")).toEqual([]);
    expect(find("does-not-exist")).toEqual([]);
  });
});

describe("replacement search", () => {
  it("uses unique subscription mappings with valid catalog destinations", async () => {
    const { PAID_TOOLS, getPaidMatches } = await import("./subscriptions");
    expect(new Set(PAID_TOOLS.map(tool => tool.id)).size).toBe(PAID_TOOLS.length);
    const published = new Set(entities.filter(entry => entry.isPublished).map(entry => entry.slug));
    for (const tool of PAID_TOOLS) {
      for (const slug of tool.candidateSlugs) expect(published.has(slug)).toBe(true);
    }
    expect(getPaidMatches(" CURSOR ")).toContain("qwen2.5-coder-32b");
    expect(getPaidMatches(" ")).toEqual([]);
  });
});
