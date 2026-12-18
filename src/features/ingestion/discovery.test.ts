import { expect, it } from "vitest";
import { leads } from "./leads";
import { discover, duplicateHints } from "./discovery";

const free = { input: 0, output: 0 };
const html = '<a href="/library/demo">Demo</a><a href="/library/demo">Duplicate</a>';
function feeds(costs: unknown[], library = html): Parameters<typeof discover>[0] {
  const models = Object.fromEntries(costs.map((cost, i) => [String(i), { id: String(i), name: "Model", cost }]));
  const provider = { id: "demo", name: "Demo", models };
  const timestamp = "2026-01-01T12:00:00Z";
  return async (source, sourceUrl) => ({
    payload: source === "Ollama" ? library : { demo: provider },
    evidence: { source, sourceUrl, asOf: timestamp, ingestedAt: timestamp },
  });
}

it("keeps only explicit zero costs and preserves source evidence", async () => {
  const result = await discover(feeds([free, undefined, {}, { input: 0 }, { ...free, output: 2 },
    { ...free, tiers: [] }, { ...free, cache_read: 1 }, { ...free, input: -1 }]));
  expect(result.providers.routes.map(row => row.id)).toEqual(["0"]);
  expect(result.library.families).toEqual(["demo"]);
  expect(result.library.sourceUrl).toBe("https://ollama.com/library");
  expect(result.providers.asOf).toBe(result.library.ingestedAt);
});

it("rejects a malformed model even when another route qualifies", async () => {
  await expect(discover(feeds([free, { input: "0", output: 0 }]))).rejects.toThrow();
});

it("rejects a changed library page or an unsafe family identifier", async () => {
  await expect(discover(feeds([free], "<html>Unavailable</html>"))).rejects.toThrow();
  await expect(discover(feeds([free], html + '<a href="/library/../bad">'))).rejects.toThrow();
});

it("flags cross-provider candidates without collapsing versions", async () => {
  const data = await discover(feeds([free]));
  const hints = duplicateHints(data, ["vendor/DE-MO:free", "vendor/demo-2:free"]);
  expect(hints.get("ollama.com/library/demo")).toEqual(["Reviewed · vendor/DE-MO:free"]);
  expect(hints.has("Reviewed · vendor/demo-2:free")).toBe(false);
});

it("binds a draft to a specific provider route and snapshot", async () => {
  const data = await discover(feeds([free, free]));
  const [first, second, family] = leads(data);
  expect(first.id).not.toBe(second.id);
  expect(first.evidence.route).toBe("models.dev/demo/0");
  expect(first.providerSlug).toBe("demo");
  expect(first.website).toBe("");
  expect(family.website).toBe("https://ollama.com/library/demo");
  data.providers.asOf = "2026-01-01T11:59:00Z";
  expect(leads(data)[0].id).not.toBe(first.id);
  expect(leads(data)[2].id).toBe(family.id);
});
