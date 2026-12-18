import { buildCandidates } from "./admin-candidates";
import repos from "@/data/repos.json";
import models from "@/data/reviewed-models.json";
import { scoreBatch } from "@/lib/free-score";
import type { Summary } from "@/lib/refresh";
import type { publishedRows } from "@/db/refresh";
import { read, readListings, readRepositories } from "./service";
import { mergeDiscovery, libraryUrl, modelsUrl } from "./discovery";
import { reviewCatalog, type ReviewBatch } from "./review";
import { monitorPricing, type pricingSchema } from "./pricing";
import type { z } from "zod";

export function pricingAlerts(current: z.infer<typeof pricingSchema>, previous: z.infer<typeof pricingSchema> = []) {
  return current.flatMap(row => {
    const before = previous.find(check => check.sourceUrl === row.sourceUrl && check.status === "Matches baseline");
    const allowance = (text: string) => text.match(/([\d,]+) completions per month/i)?.[1]?.replaceAll(",", "");
    const from = before && allowance(before.excerpt);
    const to = allowance(row.excerpt);
    if (from && to && Number(to) < Number(from)) return [row.source + " · Monthly completions reduced from " + from + " to " + to];
    if (row.status === "Review changes" && !/\bfree\b/i.test(row.excerpt)) return [row.source + " · Free plan missing from page text. Verify availability."];
    if (row.status !== "Matches baseline") return [row.source + " · " + row.status];
    if (before && row.excerpt !== before.excerpt) return [row.source + " · Pricing text changed"];
    return [];
  });
}

export async function collect(previous: z.infer<typeof pricingSchema> = []) {
  const summary: Summary = { sources: {}, alerts: [], missing: [], unranked: [], ranked: 0 };
  async function attempt<T>(name: string, load: () => Promise<T>) {
    try {
      const data = await load();
      summary.sources[name] = "ok";
      return data;
    } catch {
      summary.sources[name] = "failed";
      return null;
    }
  }
  const [router, github, directory, library, pricing] = await Promise.all([
    attempt("OpenRouter", readListings),
    attempt("GitHub", () => readRepositories(repos)),
    attempt("Models.dev", () => read("Models.dev", modelsUrl)),
    attempt("Ollama", () => read("Ollama", libraryUrl, undefined, "html")),
    attempt("Pricing", () => monitorPricing()),
  ]);
  const discovery = directory && library ? await attempt("Discovery validation", async () => mergeDiscovery(directory, library)) : null;
  if (pricing) {
    summary.alerts.push(...pricingAlerts(pricing, previous));
    if (summary.alerts.length) summary.sources.Pricing = "warning";
    if (pricing.every(row => row.status === "Unavailable")) summary.sources.Pricing = "failed";
  }
  const listingById = new Map(router?.map(row => [row.id, row]));
  if (router) for (const model of models) {
    const listing = listingById.get(model.route);
    if (!listing) summary.alerts.push(model.name + " · Free route removed");
    else if (listing.priceStatus !== "zero-listed-prices") summary.alerts.push(model.name + " · Route pricing changed");
  }
  summary.sources["Hugging Face"] = "skipped";
  const review = router && await attempt("Model review", () => reviewCatalog(router, async (...args) => {
    const source = args[0];
    const result = await attempt(source, () => read(...args));
    if (!result) throw new Error("Provider failed");
    return result;
  }));
  if (router && !review) summary.alerts.push("Model review failed. Check free allowances, routes and license evidence.");
  if (github?.some(row => row.match !== "exact")) {
    summary.sources.GitHub = "warning";
    summary.alerts.push("GitHub repository redirected. Review the mapping.");
  }
  summary.verifiedCandidates = buildCandidates(pricing ?? [])
    .filter(item => item.eligible && (item.kind === "model" ? !!review :
      !summary.alerts.some(alert => alert.startsWith(item.name + " · "))))
    .map(item => item.identity);
  return { summary, discovery, pricing, review, github };
}

type Published = Awaited<ReturnType<typeof publishedRows>>;
type Github = Awaited<ReturnType<typeof readRepositories>>;
export function dailyInputs(entries: Published, review: ReviewBatch | null, github: Github | null) {
  const missing: string[] = [];
  const unranked: Summary["unranked"] = [];
  const rows = entries.flatMap(({ id, slug, name, categoryId, providerId, docsUrl, website, repoUrl, license, kind }) => {
    const match = review?.drafts.find(model => model.slug === slug && kind === "model" &&
      model.license === license && docsUrl === "https://huggingface.co/" + model.hubId &&
      website === "https://openrouter.ai/" + model.route);
    const repo = github?.find(row => row.match === "exact" && row.slugs.includes(slug) &&
      [repoUrl, website, docsUrl].includes("https://github.com/" + row.requested));
    function signal(row: { source: string; sourceUrl: string; asOf: string; ingestedAt: string }, value: number) {
      const { source, sourceUrl, asOf, ingestedAt } = row;
      return { source, sourceUrl, asOf, ingestedAt, value };
    }
    if (!match && repo?.stars == null) {
      if (models.some(model => model.slug === slug) || Object.hasOwn(repos, slug)) missing.push(slug);
      else unranked.push({ id, slug });
      return [];
    }
    return [{ id, name, categoryId, providerId, signals: {
      ...(match ? { downloads: signal(match.card, match.card.downloads) } : {}),
      ...(repo?.stars != null ? { stars: signal(repo, repo.stars) } : {}),
    } }];
  });
  return { missing, unranked, inputs: missing.length || !rows.length ? [] : scoreBatch.parse(rows) };
}
