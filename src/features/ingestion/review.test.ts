import { describe, expect, it } from "vitest";
import models from "@/data/reviewed-models.json";
import { approvedDrafts, reviewCatalog, verifyLimits } from "./review";
import type { read } from "./service";

const policy = "Free models are capped at 20 requests per minute and 50 per day, rising to 1,000 per day once your account has bought at least $10 of credits. Failed attempts count toward that daily cap, and a negative balance blocks free models.";
const instant = "2026-12-17T12:00:00Z";
const listings = models.map(model => ({
  id: model.route, hubId: model.hubId, name: model.name, modality: "text->text",
  pricing: { prompt: "0", completion: "0" }, contextWindow: 100,
  source: "test", sourceUrl: "https://example.org", asOf: instant, ingestedAt: instant,
  priceStatus: "zero-listed-prices" as const, match: "exact",
}));

function mockRead(changeLastLicense = false): typeof read {
  return async (source, sourceUrl) => {
    const model = models.find(row => sourceUrl.includes("/" + row.hubId + "?"));
    const license = changeLastLicense && model === models.at(-1) ? "changed" : model?.license;
    const payload = model ? {
      id: model.hubId, private: false, downloads: 2, sha: "a".repeat(40),
      cardData: { license: "other", license_name: license },
    } : policy;
    return { payload, evidence: { source, sourceUrl, asOf: instant, ingestedAt: instant } };
  };
}

describe("catalog review", () => {
  it("separates unknown routes and keeps hosted rights unverified", async () => {
    const { drafts, excluded } = await reviewCatalog([...listings, { ...listings[0], id: "openrouter/free", hubId: null }], mockRead());
    expect(drafts).toHaveLength(models.length);
    expect(excluded).toEqual([{ route: "openrouter/free", reason: "router-or-alias" }]);
    expect(drafts.every(row => row.hostedCommercialUse === "unverified")).toBe(true);
    expect(drafts[0].limits).toMatchObject({ requestsPerUtcDay: 50, scope: "account" });
  });
  it("rejects a changed rate limit", () => {
    expect(() => verifyLimits(policy.replace("50 per day", "10 per day"))).toThrow();
  });
  it("rejects an incomplete batch or identity drift", async () => {
    await expect(reviewCatalog(listings.slice(1), mockRead())).rejects.toThrow("availability");
    await expect(reviewCatalog(listings.map(row => ({ ...row, hubId: null })), mockRead())).rejects.toThrow("identity");
  });
  it("rejects new charges or a single changed license", async () => {
    await expect(reviewCatalog(listings.map(row => ({ ...row, pricing: { ...row.pricing, request: "1" } })), mockRead())).rejects.toThrow("pricing");
    await expect(reviewCatalog(listings, mockRead(true))).rejects.toThrow("license");
  });
});

it("only accepts distinct, currently reviewed model identities", async () => {
  const batch = await reviewCatalog(listings, mockRead());
  expect(approvedDrafts(batch, [models[0]]).drafts).toEqual([batch.drafts[0]]);
  expect(() => approvedDrafts(batch, [models[0], models[0]])).toThrow();
  expect(() => approvedDrafts(batch, [{ ...models[0], name: "changed" }])).toThrow();
  expect(() => approvedDrafts(batch, [])).toThrow();
});
