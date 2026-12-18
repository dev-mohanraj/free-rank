import { z } from "zod";
import type { Offer } from "./schemas";

export const providers = {
  direct: "Direct sponsor", adsense: "Google AdSense", microsoft: "Microsoft",
  medianet: "Media.net", carbon: "Carbon Ads", ethical: "EthicalAds",
} as const;
const placement = z.enum(["home", "categories"]);
export type Placement = z.infer<typeof placement>;
const placements = z.string().transform(value => value.split(",").map(key => key.trim()))
  .pipe(z.array(placement).min(1).max(2).refine(values => new Set(values).size === values.length));
const config = z.object({
  ADS_ENABLED: z.literal("true"),
  ADS_PROVIDER: z.literal("direct"),
  ADS_OFFER_ID: z.string().uuid(),
  ADS_PLACEMENTS: placements,
});

export function adConfig(env: Record<string, string | undefined> = process.env) {
  const parsed = config.safeParse(env);
  return parsed.success ? parsed.data : null;
}

export function sponsorAllowed(offer: Offer | null) {
  if (!offer?.isActive || offer.type !== "sponsor" || !URL.canParse(offer.url)) return false;
  const url = new URL(offer.url);
  return url.protocol === "https:" && !url.username && !url.password && isAllowedHost(offer.url);
}

export function isAllowedHost(url: string) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return ["openrouter.ai", "huggingface.co", "runwayml.com", "pika.art", "midjourney.com", "langchain.com"]
      .some(domain => host === domain || host.endsWith("." + domain));
  } catch {
    return false;
  }
}

const publisher = z.string().regex(/^ca-pub-[0-9]{16}$/);
const slot = z.string().regex(/^[0-9]{10}$/);
type Environment = Record<string, string | undefined>;

// Public publisher identifier supplied for freerank.dev. Never use an API key here.
const freeRankPublisher = "ca-pub-5105483461754735";

function publisherId(env: Environment) {
  return publisher.safeParse(env.ADSENSE_CLIENT_ID ?? freeRankPublisher).data;
}

export function verificationClient(env: Environment = process.env) {
  const provider = env.ADS_PROVIDER ?? "adsense";
  const verify = env.ADSENSE_VERIFY ?? "true";
  if (provider !== "adsense" || verify !== "true" || env.DATA_MODE !== "db" ||
      env.DB_FIXTURES === "true" || env.VERCEL_ENV === "preview") return null;
  return publisherId(env) ?? null;
}

export function sellerRecord(env: Environment = process.env) {
  const client = verificationClient(env);
  return client ? `google.com, ${client.slice(3)}, DIRECT, f08c47fec0942fa0\n` : null;
}

export function adsenseSetup(env: Environment = process.env) {
  const pages = placements.safeParse(env.ADS_PLACEMENTS).data ?? [];
  const client = publisherId(env);
  const slots = {
    home: slot.safeParse(env.ADSENSE_HOME_SLOT).data,
    categories: slot.safeParse(env.ADSENSE_CATEGORIES_SLOT).data,
  };
  const checks = [
    { label: "Publisher ID", ready: !!client },
    { label: "Google seller record at /ads.txt", ready: !!sellerRecord(env) },
    { label: "Ad unit ID for every selected placement", ready: pages.length > 0 && pages.every(page => !!slots[page]) },
    { label: "Site approval confirmed by operator", ready: env.ADSENSE_APPROVED === "true" },
    { label: "Production catalog on freerank.dev", ready: env.NODE_ENV === "production" &&
      env.NEXT_PUBLIC_SITE_URL === "https://freerank.dev" && env.DATA_MODE === "db" && env.DB_FIXTURES !== "true" &&
      (!env.VERCEL_ENV || env.VERCEL_ENV === "production") },
    { label: "Ad delivery switched on", ready: env.ADS_PROVIDER === "adsense" && env.ADS_ENABLED === "true" },
  ];
  return { checks, pages, client, slots, enabled: checks.every(check => check.ready) };
}
