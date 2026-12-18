import { isFreeRankOrigin } from "./site-origin";
import { z } from "zod";
import type { Offer } from "./schemas";

export const providers = {
  direct: "Direct sponsor", adsense: "Google AdSense", microsoft: "Microsoft",
  amazon: "Amazon Publisher Services", medianet: "Media.net", carbon: "Carbon Ads", ethical: "EthicalAds",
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
    { label: "Production catalog on freerank.dev", ready: productionCatalog(env) },
    { label: "Ad delivery switched on", ready: env.ADS_PROVIDER === "adsense" && env.ADS_ENABLED === "true" },
  ];
  return { checks, pages, client, slots, enabled: checks.every(check => check.ready) };
}

function productionCatalog(env: Environment) {
  return env.NODE_ENV === "production" && isFreeRankOrigin(env.NEXT_PUBLIC_SITE_URL) &&
    env.DATA_MODE === "db" && env.DB_FIXTURES !== "true" &&
    (!env.VERCEL_ENV || env.VERCEL_ENV === "production");
}

const carbonScript = z.string().max(512).refine(value => {
  if (!/^https:\/\/cdn\.carbonads\.com\/carbon\.js\?[a-zA-Z0-9_=&.-]+$/.test(value)) return false;
  const params = new URL(value).searchParams;
  return params.size === 3 && !!params.get("serve") && !!params.get("placement") && params.get("format") === "cover";
});
const ethicalPublisher = z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/);

export type DeveloperAd = { network: "carbon"; src: string } | { network: "ethical"; publisher: string };

export function developerAds(env: Environment = process.env) {
  const pages = placements.safeParse(env.ADS_PLACEMENTS).data ?? [];
  const src = carbonScript.safeParse(env.CARBON_SCRIPT_URL).data;
  const publisher = ethicalPublisher.safeParse(env.ETHICALADS_PUBLISHER).data;
  const selected: DeveloperAd | null =
    env.ADS_PROVIDER === "carbon" && env.CARBON_APPROVED === "true" && src ? { network: "carbon", src } :
    env.ADS_PROVIDER === "ethical" && env.ETHICALADS_APPROVED === "true" && publisher ? { network: "ethical", publisher } : null;
  const active = env.ADS_ENABLED === "true" && pages.length && productionCatalog(env) ? selected : null;
  return { pages, active, carbonConfigured: !!src, ethicalConfigured: !!publisher };
}

// Accept complete, provider-issued seller rows only. Invalid batches never replace Google's record.
const sellerLine = z.string().trim().max(350)
  .regex(/^(?:[a-z0-9-]+\.)+[a-z]{2,}, *[a-z0-9._:-]+, *(DIRECT|RESELLER)(?:, *[a-z0-9_-]+)?$/i)
  .transform(line => line.split(",").map(part => part.trim()).join(", "));

export function additionalSellers(env: Environment = process.env) {
  const raw = env.ADS_TXT_EXTRA?.trim();
  if (!raw) return [];
  const parsed = z.array(sellerLine).max(100).safeParse(raw.split(/\r?\n|;/));
  return parsed.success ? [...new Set(parsed.data)] : null;
}

export function adsTxt(env: Environment = process.env) {
  if (env.DATA_MODE !== "db" || env.DB_FIXTURES === "true" || env.VERCEL_ENV === "preview") return null;
  const rows = new Set(additionalSellers(env) ?? []);
  const google = sellerRecord(env);
  if (google) rows.add(google.trim());
  return rows.size ? [...rows].join("\n") + "\n" : null;
}
