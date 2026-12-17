import { describe, expect, it } from "vitest";
import { entities } from "@/data/seed";
import { coldWeights, scoreCatalog, scoreWeights } from "./free-score";

const signal = (value: number) => ({
  value, source: "test", sourceUrl: "https://example.org/test",
  asOf: "2026-01-01T00:00:00Z", ingestedAt: "2026-01-01T12:00:00Z",
});
const rows = entities.map(({ id, name, providerId }) => ({
  id, name, providerId, categoryId: entities[0].categoryId, signals: { tokens: signal(10) },
}));

describe("Free Score v1", () => {
  it("is neutral for identical observations and stable across input order", () => {
    const batch = rows.slice(0, 5);
    const scored = scoreCatalog(batch);
    expect(scored.every(r => r.score === 50 && r.version === "v1")).toBe(true);
    expect(scored).toEqual(scoreCatalog([...batch].reverse()));
    expect(scored[0].weights).toEqual(coldWeights);
  });
  it("responds to log-scaled popularity and caps the savings ratio", () => {
    const [winner] = scoreCatalog([{ ...rows[0], signals: { tokens: signal(100), savingsRatio: signal(7) } }, ...rows.slice(1)]);
    expect(winner.breakdown.popularity).toBeGreaterThan(0.5);
    expect(winner.breakdown.savings).toBe(1);
    expect(winner.id).toBe(rows[0].id);
  });
  it("uses organic activity only and switches weights at the threshold", () => {
    const weights = (views: number) => scoreCatalog([{ ...rows[0], signals: { views: signal(views) } }])[0].weights;
    expect(weights(99)).toEqual(coldWeights);
    expect(weights(100)).toEqual(scoreWeights);
    expect(() => scoreCatalog([{ ...rows[0], signals: { affiliateClicks: signal(200) } }])).toThrow();
  });
  it("rejects the whole batch when one observation is invalid or unsourced", () => {
    for (const bad of [signal(-1), { ...signal(3), sourceUrl: "" }, { ...signal(3), ingestedAt: "bad" }]) {
      expect(() => scoreCatalog([rows[0], { ...rows[1], signals: { downloads: bad } }])).toThrow();
    }
    expect(() => scoreCatalog([rows[0], rows[0]])).toThrow();
    expect(() => scoreCatalog([{ ...rows[0], signals: {} }])).toThrow();
  });
  it("caps featured entries and retains the entire ranked catalog", () => {
    const ranked = scoreCatalog(rows.map(row => ({ ...row, providerId: rows[0].providerId })));
    expect(ranked.filter(r => r.isFeatured)).toHaveLength(3);
    expect(ranked.map(r => r.rank)).toEqual(rows.map((_, i) => i + 1));
    expect(ranked.map(r => r.categoryRank)).toEqual(rows.map((_, i) => i + 1));
  });
});

it("keeps identical fractional quality signals neutral", () => {
  const batch = rows.slice(0, 7).map(row => ({ ...row, signals: { analysis: signal(0.1) } }));
  expect(scoreCatalog(batch).every(row => row.score === 50)).toBe(true);
});
