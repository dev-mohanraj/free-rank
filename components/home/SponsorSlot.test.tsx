import { afterEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SponsorSlot } from "./SponsorSlot";
import { mockRepository } from "@/lib/repo/mock";
import { adConfig, sponsorAllowed } from "@/lib/advertising";

const offer = { id: "d519b7bb-f662-4210-91ce-9490c3fe4e64", slug: "sample", label: "Example sponsor",
  url: "https://openrouter.ai/", type: "sponsor" as const, isActive: true, allowedHosts: [],
  createdAt: new Date(), updatedAt: new Date() };
afterEach(() => { vi.unstubAllEnvs(); });

it("only delivers a configured sponsor on an enabled placement", async () => {
  const repo = { ...mockRepository, getOfferById: vi.fn(async () => offer) };
  const config = { ADS_ENABLED: "true", ADS_PROVIDER: "direct", ADS_OFFER_ID: offer.id, ADS_PLACEMENTS: "home" };
  expect(adConfig({ ...config, ADS_PROVIDER: "adsense" })).toBeNull();
  expect(adConfig({ ...config, ADS_PLACEMENTS: "admin" })).toBeNull();
  vi.stubEnv("ADS_ENABLED", "false");
  expect(await SponsorSlot({ repo, placement: "home" })).toBeNull();
  for (const [key, value] of Object.entries(config)) vi.stubEnv(key, value);
  expect(await SponsorSlot({ repo, placement: "categories" })).toBeNull();
  expect(repo.getOfferById).not.toHaveBeenCalled();
  const html = renderToStaticMarkup(await SponsorSlot({ repo, placement: "home" }));
  expect(html).toContain("sponsored nofollow noopener");
  expect(html).toContain("/go/" + offer.id);
  expect(html).not.toContain(offer.url);
  expect(sponsorAllowed({ ...offer, type: "affiliate" })).toBe(false);
  expect(sponsorAllowed({ ...offer, isActive: false })).toBe(false);
  expect(sponsorAllowed({ ...offer, url: "https://openrouter.ai.example.org" })).toBe(false);
});
