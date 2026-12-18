import { expect, it } from "vitest";
import { pricingAlerts } from "./daily";

it("flags lower allowances, missing free plans and changes in pricing evidence", () => {
  const row = { source: "Tool", sourceUrl: "https://example.org", asOf: "2026-12-01T00:00:00Z",
    ingestedAt: "2026-12-01T00:00:00Z", status: "Matches baseline" as const, excerpt: "Free 2,000 completions per month" };
  expect(pricingAlerts([row], [row])).toEqual([]);
  expect(pricingAlerts([{ ...row, excerpt: "Free 500 completions per month" }], [row])[0]).toContain("reduced");
  expect(pricingAlerts([{ ...row, excerpt: "Pro only", status: "Review changes" }], [row])[0]).toContain("missing");
  expect(pricingAlerts([{ ...row, excerpt: "Free with limits" }], [row])[0]).toContain("changed");
});
