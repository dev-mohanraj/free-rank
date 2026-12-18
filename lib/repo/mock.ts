import type { Repository, EntityFilters } from "./index";
import type { Entity } from "@/lib/schemas";
import { categories as categoriesData, providers as providersData, entities as entitiesData, metricsDaily as metricsDailyData, benchmarks as benchmarksData, paidTiers as paidTiersData, comparisonPages as comparisonPagesData, offers as offersData, catalogDaily as catalogDailyData } from "@/data/seed";

function filterEntities(entities: Entity[], filters?: EntityFilters): Entity[] {
  if (!filters) return [...entities];
  return entities.filter((e) => {
    if (filters.category && e.categoryId !== filters.category && !e.additionalCategoryIds?.includes(filters.category)) return false;
    if (filters.provider && e.providerId !== filters.provider) return false;
    if (filters.hostingType) {
      const provider = providersData.find((p) => p.id === e.providerId);
      if (provider?.hostingType !== filters.hostingType) return false;
    }
    if (filters.license && e.license !== filters.license) return false;
    if (filters.commercialUse !== undefined) return false; // No verified rights in the demo catalog.
    if (filters.minFreeScore !== undefined && e.freeScore < filters.minFreeScore) return false;
    if (filters.maxFreeScore !== undefined && e.freeScore > filters.maxFreeScore) return false;
    if (filters.publishedOnly && !e.isPublished) return false;
    return true;
  });
}

export const mockRepository: Repository = {
  async getCategories() {
    return categoriesData;
  },

  async getCategoryBySlug(slug: string) {
    return categoriesData.find((c) => c.slug === slug) || null;
  },

  async getProviders() {
    return providersData;
  },

  async getProviderBySlug(slug: string) {
    return providersData.find((p) => p.slug === slug) || null;
  },

  async getEntities(filters?: EntityFilters) {
    const filtered = filterEntities(entitiesData, filters);
    return filtered.sort((a, b) => b.freeScore - a.freeScore);
  },

  async getEntityBySlug(slug: string) {
    return entitiesData.find((e) => e.slug === slug) || null;
  },

  async getEntityById(id: string) {
    return entitiesData.find((e) => e.id === id) || null;
  },

  async getEntitiesByCategory(categorySlug: string) {
    const category = categoriesData.find((c) => c.slug === categorySlug);
    if (!category) return [];
    return entitiesData
      .filter((e) => (e.categoryId === category.id || e.additionalCategoryIds?.includes(category.id)) && e.isPublished)
      .sort((a, b) => b.freeScore - a.freeScore);
  },

  async getPublishedEntities() {
    return entitiesData.filter((e) => e.isPublished).sort((a, b) => b.freeScore - a.freeScore);
  },

  async searchEntities(query: string) {
    const q = query.toLowerCase();
    return entitiesData
      .filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.shortDescription?.toLowerCase().includes(q)
      )
      .sort((a, b) => b.freeScore - a.freeScore);
  },

  async getChangeWindow(date, previous) {
    return {
      metrics: metricsDailyData.filter(row => +row.date === +date || (previous && +row.date === +previous)),
      unranked: [],
      baseline: !catalogDailyData.some(row => +row.date < +date),
    };
  },
  async getStandings() { return new Map(); },
  async getMetricsDaily(entityId: string, days = 90) {
    // Use fixed reference date for deterministic static generation
    const referenceDate = new Date("2026-12-09");
    const cutoff = new Date(referenceDate);
    cutoff.setDate(cutoff.getDate() - days);
    return metricsDailyData
      .filter((m) => m.entityId === entityId && new Date(m.date) >= cutoff)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  async getLatestMetrics(entityId: string) {
    const metrics = await this.getMetricsDaily(entityId, 1);
    return metrics[0] || null;
  },

  async getLeaderboard(categorySlug?: string, limit = 10) {
    let entities = entitiesData.filter((e) => e.isPublished);
    if (categorySlug) {
      const category = categoriesData.find((c) => c.slug === categorySlug);
      if (category) entities = entities.filter((e) => e.categoryId === category.id || e.additionalCategoryIds?.includes(category.id));
    }
    return entities.sort((a, b) => b.freeScore - a.freeScore).slice(0, limit);
  },

  async getMovement(entityId: string, period: "1d" | "7d" | "30d" | "90d") {
    const daysMap = { "1d": 1, "7d": 7, "30d": 30, "90d": 90 };
    const days = daysMap[period];
    const metrics = await this.getMetricsDaily(entityId, days + 1);
    if (metrics.length < 2) return null;
    return metrics[metrics.length - 1].rank - metrics[0].rank;
  },

  async getAttribution(entityId: string) {
    const latest = await this.getLatestMetrics(entityId);
    return latest?.attribution || null;
  },

  async getBenchmarks(entityId: string) {
    return benchmarksData.filter((b) => b.entityId === entityId);
  },

  async getPaidTiers(entityId: string) {
    return paidTiersData.filter((p) => p.entityId === entityId && p.isActive);
  },

  async getComparisonPages() {
    return comparisonPagesData.filter((c) => c.status === "published");
  },

  async getComparisonPageBySlug(slug: string) {
    return comparisonPagesData.find((c) => c.slug === slug) || null;
  },

  async getOffers() {
    return offersData.filter((o) => o.isActive);
  },

  async getOfferById(id: string) {
    return offersData.find((o) => o.id === id) || null;
  },

  async recordClick(click) {
    console.log("[mock] click recorded:", click);
  },

  async getCatalogDaily(days = 90) {
    // Use fixed reference date for deterministic static generation
    const referenceDate = new Date("2026-12-09");
    const cutoff = new Date(referenceDate);
    cutoff.setDate(cutoff.getDate() - days);
    return catalogDailyData
      .filter((c) => new Date(c.date) >= cutoff)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },
};