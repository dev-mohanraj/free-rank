import { readFile } from "node:fs/promises";
import { z } from "zod";
import tools from "@/data/reviewed-tools.json";

export const plans = z.object({
  checked: z.string().date(),
  items: z.array(z.object({
    checked: z.string().date().optional(),
    name: z.string().min(1),
    access: z.enum(["Free app plan", "Free API tier", "Needs verification"]),
    detail: z.string().min(1),
    source: z.string().url().startsWith("https://"),
  }).strict()).nonempty(),
}).strict().parse(tools);

// Narrow sentinels for the reviewed free plan. A match does not verify account access.
const checks: Record<string, RegExp> = {
  ElevenLabs: /Free \$0 \/mo.{0,220}10k credits per month/i,
  Tavily: /Researcher Free \/ month.{0,60}1,000 API credits \/ month/i,
  Firecrawl: /Free Plan.{0,110}1,000 credits \/ month \$ 0 \/month/i,
  Descript: /Free \$0.{0,85}text-based editing.{0,50}AI tools/i,
  Grammarly: /Free Write without spelling and grammar mistakes\..{0,60}Write without mistakes See your writing tone/i,
  Claude: /Free Try Claude \$\s*0 Free for everyone Try Claude Limited usage every 5 hours and every week/i,
  Grok: /Free \$\s*0 \/month Get started Limited AI usage AI features Limited Chat requests Limited Grok Build agent requests/i,
  "GitHub Copilot": /Free For getting started with GitHub Copilot\. \$\s*0 USD.{0,100}2,000 completions per month/i,
  ChatGPT: /Free Intelligence for everyday tasks \$\s*0\s*\/\s*month/i,
  "Gemini API": /Free For developers.{0,120}Limited access to certain models.{0,15}Free input & output tokens/i,
};

const observations = z.array(z.object({
  source: z.string(), sourceUrl: z.string().url(), asOf: z.string().datetime(), ingestedAt: z.string().datetime(),
  status: z.enum(["Matches baseline", "Review changes", "Redirected", "Unreadable", "Unavailable"]),
  excerpt: z.string().max(300),
}));

// The first shared snapshot predates the five additional providers.
// Accept only a complete, ordered batch for a known version of the registry.
export const savedPricing = observations.refine(rows =>
  (rows.length === 6 || rows.length === plans.items.length) && rows.every((row, index) =>
    row.source === plans.items[index].name && row.sourceUrl === plans.items[index].source));
export const pricingSchema = savedPricing.refine(rows => rows.length === plans.items.length);

export async function monitorPricing(request: typeof fetch = fetch) {
  return pricingSchema.parse(await Promise.all(plans.items.map(async plan => {
    const evidence = { source: plan.name, sourceUrl: plan.source, asOf: new Date().toISOString() };
    function report(status: string, excerpt = "") {
      return { ...evidence, status, excerpt, ingestedAt: new Date().toISOString() };
    }
    try {
      const response = await request(plan.source, {
        signal: AbortSignal.timeout(15000), headers: { "Accept-Language": "en-US" },
      });
      const url = new URL(response.url || plan.source);
      const allowed = url.origin === new URL(plan.source).origin ||
        (plan.name === "Gemini API" && url.href === "https://aistudio.google.com/docs/pricing");
      if (!response.ok || !allowed) {
        await response.body?.cancel();
        return report(allowed ? "Unavailable" : "Redirected", url.hostname);
      }
      const text = (await response.text()).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
        .replace(/<[^>]+>/g, " ").replace(/&(?:amp|#38);/g, "&").replace(/\s+/g, " ");
      if (text.length < 80) return report("Unreadable");
      const match = checks[plan.name]?.exec(text);
      const index = match?.index ?? Math.max(0, text.search(/\bfree\b/i));
      return report(match ? "Matches baseline" : "Review changes", text.slice(index, index + 300));
    } catch {
      return report("Unavailable");
    }
  })));
}

export async function pricingSnapshot(shared = false) {
  try {
    if (shared && process.env.DATA_MODE === "db") {
      const { latestFeed } = await import("@/db/refresh");
      const snapshot = await latestFeed("pricing");
      if (snapshot != null) return savedPricing.parse(snapshot);
    }
    return savedPricing.parse(JSON.parse(await readFile(".local/ingestion/pricing.json", "utf8")));
  } catch {
    return [];
  }
}
