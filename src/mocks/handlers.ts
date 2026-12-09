import { http, HttpResponse, delay } from "msw";
import { entities, categories, providers, metricsDaily, benchmarks, paidTiers, comparisonPages, offers, catalogDaily } from "@/data/seed";

function getScenario(request: Request): string {
  const url = new URL(request.url);
  return url.searchParams.get("scenario") || "normal";
}

function applyScenario<T>(data: T[], scenario: string): T[] {
  if (scenario === "normal") return data;
  if (scenario === "empty") return [];
  if (scenario === "error") throw new Error("Simulated server error");
  return data;
}

function maybeDelay(scenario: string) {
  if (scenario === "slow") return delay(2000);
  return delay(0);
}

export const handlers = [
  // Categories
  http.get("/api/categories", async ({ request }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
    return HttpResponse.json(applyScenario(categories, scenario));
  }),

  http.get("/api/categories/:slug", async ({ request, params }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch category" }, { status: 500 });
    const category = categories.find((c) => c.slug === params.slug);
    if (!category) return HttpResponse.json({ error: "Not found" }, { status: 404 });
    return HttpResponse.json(category);
  }),

  // Providers
  http.get("/api/providers", async ({ request }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch providers" }, { status: 500 });
    return HttpResponse.json(applyScenario(providers, scenario));
  }),

  http.get("/api/providers/:slug", async ({ request, params }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch provider" }, { status: 500 });
    const provider = providers.find((p) => p.slug === params.slug);
    if (!provider) return HttpResponse.json({ error: "Not found" }, { status: 404 });
    return HttpResponse.json(provider);
  }),

  // Entities
  http.get("/api/entities", async ({ request }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch entities" }, { status: 500 });

    const url = new URL(request.url);
    const filters = {
      category: url.searchParams.get("category") || undefined,
      provider: url.searchParams.get("provider") || undefined,
      hostingType: url.searchParams.get("hostingType") || undefined,
      license: url.searchParams.get("license") || undefined,
      minFreeScore: url.searchParams.get("minFreeScore") ? parseInt(url.searchParams.get("minFreeScore")!) : undefined,
      maxFreeScore: url.searchParams.get("maxFreeScore") ? parseInt(url.searchParams.get("maxFreeScore")!) : undefined,
      publishedOnly: url.searchParams.get("publishedOnly") === "true",
    };

    let filtered = entities.filter((e) => {
      if (filters.category && e.categoryId !== filters.category) return false;
      if (filters.provider && e.providerId !== filters.provider) return false;
      if (filters.minFreeScore !== undefined && e.freeScore < filters.minFreeScore) return false;
      if (filters.maxFreeScore !== undefined && e.freeScore > filters.maxFreeScore) return false;
      if (filters.publishedOnly && !e.isPublished) return false;
      return true;
    });

    if (filters.hostingType) {
      filtered = filtered.filter((e) => {
        const provider = providers.find((p) => p.id === e.providerId);
        return provider?.hostingType === filters.hostingType;
      });
    }

    return HttpResponse.json(applyScenario(filtered.sort((a, b) => b.freeScore - a.freeScore), scenario));
  }),

  http.get("/api/entities/:slug", async ({ request, params }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch entity" }, { status: 500 });
    const entity = entities.find((e) => e.slug === params.slug);
    if (!entity) return HttpResponse.json({ error: "Not found" }, { status: 404 });
    return HttpResponse.json(entity);
  }),

  http.get("/api/entities/:slug/metrics", async ({ request, params }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch metrics" }, { status: 500 });

    const url = new URL(request.url);
    const days = parseInt(url.searchParams.get("days") || "90");
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const entityMetrics = metricsDaily
      .filter((m) => m.entityId === params.slug && new Date(m.date) >= cutoff)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return HttpResponse.json(applyScenario(entityMetrics, scenario));
  }),

  http.get("/api/entities/:slug/benchmarks", async ({ request, params }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch benchmarks" }, { status: 500 });
    const entityBenchmarks = benchmarks.filter((b) => b.entityId === params.slug);
    return HttpResponse.json(applyScenario(entityBenchmarks, scenario));
  }),

  http.get("/api/entities/:slug/paid-tiers", async ({ request, params }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch paid tiers" }, { status: 500 });
    const entityPaidTiers = paidTiers.filter((p) => p.entityId === params.slug && p.isActive);
    return HttpResponse.json(applyScenario(entityPaidTiers, scenario));
  }),

  // Leaderboard
  http.get("/api/leaderboard", async ({ request }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });

    const url = new URL(request.url);
    const categorySlug = url.searchParams.get("category") || undefined;
    const limit = parseInt(url.searchParams.get("limit") || "10");

    let filtered = entities.filter((e) => e.isPublished);
    if (categorySlug) {
      const category = categories.find((c) => c.slug === categorySlug);
      if (category) filtered = filtered.filter((e) => e.categoryId === category.id);
    }

    const leaderboard = filtered.sort((a, b) => b.freeScore - a.freeScore).slice(0, limit);
    return HttpResponse.json(applyScenario(leaderboard, scenario));
  }),

  // Comparison pages
  http.get("/api/comparisons", async ({ request }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch comparisons" }, { status: 500 });
    const published = comparisonPages.filter((c) => c.status === "published");
    return HttpResponse.json(applyScenario(published, scenario));
  }),

  http.get("/api/comparisons/:slug", async ({ request, params }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch comparison" }, { status: 500 });
    const comparison = comparisonPages.find((c) => c.slug === params.slug);
    if (!comparison) return HttpResponse.json({ error: "Not found" }, { status: 404 });
    return HttpResponse.json(comparison);
  }),

  // Offers & Clicks
  http.get("/api/offers", async ({ request }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch offers" }, { status: 500 });
    const activeOffers = offers.filter((o) => o.isActive);
    return HttpResponse.json(applyScenario(activeOffers, scenario));
  }),

  http.post("/api/clicks", async ({ request }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to record click" }, { status: 500 });
    const body = await request.json();
    console.log("[MSW] Click recorded:", body);
    return HttpResponse.json({ success: true });
  }),

  // Catalog stats
  http.get("/api/catalog", async ({ request }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to fetch catalog stats" }, { status: 500 });

    const url = new URL(request.url);
    const days = parseInt(url.searchParams.get("days") || "90");
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const stats = catalogDaily
      .filter((c) => new Date(c.date) >= cutoff)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return HttpResponse.json(applyScenario(stats, scenario));
  }),

  // Search
  http.get("/api/search", async ({ request }) => {
    const scenario = getScenario(request);
    await maybeDelay(scenario);
    if (scenario === "error") return HttpResponse.json({ error: "Failed to search" }, { status: 500 });

    const url = new URL(request.url);
    const query = url.searchParams.get("q") || "";
    if (!query.trim()) return HttpResponse.json([]);

    const q = query.toLowerCase();
    const results = entities
      .filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.shortDescription?.toLowerCase().includes(q)
      )
      .sort((a, b) => b.freeScore - a.freeScore)
      .slice(0, 20);

    return HttpResponse.json(applyScenario(results, scenario));
  }),
];