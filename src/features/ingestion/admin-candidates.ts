import { createHash } from "node:crypto";
import models from "@/data/reviewed-models.json";
import { draftSchema, type Candidate } from "@/lib/publication";
import { manifest } from "./review";
import { plans, pricingSnapshot } from "./pricing";

function identity(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

const vendors: Record<string, [string, string, string, Candidate["category"]]> = {
  ElevenLabs: ["elevenlabs", "elevenlabs", "ElevenLabs", "audio"],
  Tavily: ["tavily", "tavily", "Tavily", "search"],
  Firecrawl: ["firecrawl", "firecrawl", "Firecrawl", "developer"],
  Descript: ["descript", "descript", "Descript", "video"],
  Grammarly: ["grammarly", "grammarly", "Grammarly", "writing"],
  Claude: ["claude", "anthropic", "Anthropic", "chat"],
  Grok: ["grok", "xai", "xAI", "chat"],
  Cursor: ["cursor", "cursor", "Cursor", "developer"],
  ChatGPT: ["chatgpt", "openai", "OpenAI", "chat"],
  "GitHub Copilot": ["github-copilot", "github", "GitHub", "developer"],
  "Gemini API": ["gemini-api", "google", "Google", "developer"],
};

export async function candidates(): Promise<Candidate[]> {
  return buildCandidates(await pricingSnapshot(true));
}

export function buildCandidates(pricing: Awaited<ReturnType<typeof pricingSnapshot>>): Candidate[] {
  const tools = plans.items.map((plan, i) => {
    const check = pricing[i];
    const [slug, providerSlug, provider, category] = vendors[plan.name];
    return {
      ...draftSchema.parse({ slug, providerSlug, provider, category, name: plan.name, kind: "tool",
        source: plan.source, website: plan.source, details: plan.detail, hosting: "cloud-only" }),
      identity: identity([plan, check?.status, check?.excerpt]), curated: true,
      status: check?.status ?? "Pricing check missing",
      eligible: plan.access !== "Needs verification" && check?.status === "Matches baseline",
    };
  });
  return [...tools, ...manifest.parse(models).map(model => ({
    ...draftSchema.parse({ slug: model.slug, name: model.name, kind: "model", category: "text",
      provider: "OpenRouter", providerSlug: "openrouter", hosting: "cloud-only",
      source: "https://huggingface.co/" + model.hubId, website: "https://openrouter.ai/" + model.route,
      details: "OpenRouter route " + model.route + ". Shared account limits apply.", license: model.license }),
    identity: identity(model), status: model.license, eligible: true, curated: true,
  }))];
}
