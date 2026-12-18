import { expect, it } from "vitest";
import { reviewPlan } from "./assistant";

const row = {
  identity: "a".repeat(64), state: "Pending" as const, stored: false, eligible: true, curated: true,
  previousId: 0, name: "Test tool", slug: "test-tool", category: "developer" as const,
  kind: "tool" as const, provider: "Vendor", providerSlug: "vendor", hosting: "cloud-only" as const,
  website: "https://example.org", source: "https://example.org/pricing", license: "", details: "Test", status: "Matches baseline",
};
const run = { id: "fixture", startedAt: new Date(0), status: "success",
  summary: { sources: {}, ranked: 1, alerts: [], missing: [], unranked: [], verifiedCandidates: [row.identity] } };

it("requires the exact identity from a successful recent refresh", () => {
  const reason = (snapshot: typeof run, now = 1) => reviewPlan([row], new Set(), snapshot, now).rows[0].reason;
  expect(reason(run)).toBe("");
  expect(reason(run, 36 * 3600000 + 1)).toBeTruthy();
  expect(reason(run, -1)).toBeTruthy();
  expect(reason({ ...run, status: "failed" })).toBeTruthy();
  expect(reason({ ...run, summary: { ...run.summary, verifiedCandidates: [] } })).toBeTruthy();
});

it("leaves duplicate, reviewed, held and manual entries alone", () => {
  for (const changes of [{ curated: false }, { stored: true }, { previousId: 1 }, { eligible: false }]) {
    expect(reviewPlan([{ ...row, ...changes }], new Set(), run, 1).rows[0].reason).toBeTruthy();
  }
  expect(reviewPlan([row], new Set([row.name]), run, 1).rows[0].reason).toBeTruthy();
  const duplicate = { ...row, name: "Test-Tool", state: "Held" as const };
  expect(reviewPlan([row, duplicate], new Set(), run, 1).rows.map(item => item.reason)).toEqual(["Possible duplicate"]);
});
