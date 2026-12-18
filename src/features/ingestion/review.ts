import { z } from "zod";
import reviewed from "@/data/reviewed-models.json";
import { priceStatus, read, type previewIngestion } from "./service";

const licenseTerms = {
  "apache-2.0": "https://www.apache.org/licenses/LICENSE-2.0",
  "openmdw-1.1": "https://openmdw.ai/license/1-1/",
  "nvidia-open-model-agreement": "https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/",
  "lfm1.0": "https://huggingface.co/LiquidAI/LFM3-1.7B/blob/main/LICENSE",
  "glm-5.3": "https://huggingface.co/zai-org/GLM-5.3/blob/main/LICENSE",
};
export const manifest = z.array(z.object({
  slug: z.string().max(128).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: z.string().min(1).max(256),
  route: z.string().regex(/^[a-z0-9.-]+\/[a-z0-9.-]+:free$/),
  hubId: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  license: z.enum(["apache-2.0", "openmdw-1.1", "nvidia-open-model-agreement", "lfm1.0", "glm-5.3"]),
}).strict()).min(1).refine(rows => (["slug", "route", "hubId"] as const)
  .every(field => new Set(rows.map(row => row[field])).size === rows.length), "Duplicate reviewed identity");

const hubCard = z.object({
  id: z.string(), private: z.literal(false), sha: z.string().regex(/^[a-f0-9]{40}$/),
  downloads: z.number().int().safe().nonnegative(),
  cardData: z.object({ license: z.string(), license_name: z.string().optional() }),
});

type Listing = Awaited<ReturnType<typeof previewIngestion>>["openRouter"][number];

export function verifyLimits(html: unknown) {
  // Fail closed if the published policy changes. Do not infer allowances from token prices.
  const policy = z.string().parse(html).replace(/\s+/g, " ");
  if (!/Free models are capped at 20 requests per minute and 50 per day, rising to 1,000 per day once your account has bought at least \$10 of credits\./i.test(policy)
    || !policy.includes("Failed attempts count toward that daily cap")
    || !policy.includes("a negative balance blocks free models")) {
    throw new Error("OpenRouter limits changed or are unavailable. Review the pricing page.");
  }
  return { scope: "account", requestsPerMinute: 20, requestsPerUtcDay: 50,
    upgradedDailyLimit: 1000, creditPurchaseThresholdUSD: 10, failedAttemptsCount: true,
    negativeBalanceBlocksFreeModels: true } as const;
}

export async function reviewCatalog(listings: Listing[], fetchSource = read) {
  const models = manifest.parse(reviewed);
  const listingByRoute = new Map(listings.map(row => [row.id, row]));
  const pricing = await fetchSource("OpenRouter", "https://openrouter.ai/pricing", undefined, "html");
  const limits = { ...pricing.evidence, ...verifyLimits(pricing.payload) };
  const drafts = [];
  for (const model of models) {
    const listing = listingByRoute.get(model.route);
    if (!listing || listing.hubId !== model.hubId || priceStatus(listing.pricing) !== "zero-listed-prices"
      || !listing.modality.endsWith("->text")) {
      throw new Error(`Recheck availability, identity or pricing for ${model.route}`);
    }
    const url = "https://huggingface.co/api/models/" + model.hubId +
      "?expand[]=cardData&expand[]=private&expand[]=sha&expand[]=downloads";
    const response = await fetchSource("Hugging Face", url);
    const card = hubCard.parse(response.payload);
    const license = card.cardData.license === "other" ? card.cardData.license_name : card.cardData.license;
    if (card.id !== model.hubId || license !== model.license) {
      throw new Error(`Recheck model identity or license for ${model.route}`);
    }
    drafts.push({
      ...model, listing: { ...listing, match: "exact" }, limits,
      card: { ...response.evidence, revision: card.sha, downloads: card.downloads },
      terms: licenseTerms[model.license], hostedCommercialUse: "unverified" as const,
    });
  }
  const excluded = listings.filter(row => row.priceStatus === "zero-listed-prices" &&
    !models.some(model => model.route === row.id)).map(row => ({
      route: row.id, reason: row.id === "openrouter/free" || row.id.startsWith("~") ?
        "router-or-alias" : row.hubId ? "not-reviewed" : "missing-upstream-identity",
    }));
  return { drafts, excluded };
}

export type ReviewBatch = Awaited<ReturnType<typeof reviewCatalog>>;

export function approvedDrafts(batch: ReviewBatch, input: unknown): ReviewBatch {
  const approvals = manifest.parse(input);
  const drafts = approvals.map(model => {
    const draft = batch.drafts.find(candidate => candidate.slug === model.slug);
    if (!draft || draft.route !== model.route || draft.name !== model.name ||
      draft.hubId !== model.hubId || draft.license !== model.license) {
      throw new Error("Approval differs from current reviewed identity");
    }
    return draft;
  });
  return { ...batch, drafts };
}
