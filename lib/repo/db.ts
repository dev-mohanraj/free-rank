import type { Repository, EntityFilters } from "./index";
import type {
  Entity,
  Category,
  Provider,
  MetricsDaily,
  Benchmark,
  PaidTier,
  ComparisonPage,
  Offer,
  CatalogDaily,
} from "@/lib/schemas";
import { env, isMockMode } from "@/lib/env";

export const dbRepository: Repository = {
  async getCategories() {
    if (isMockMode) return [];
    // TODO: Implement with Drizzle
    throw new Error("DB repository not implemented - requires DATABASE_URL");
  },

  async getCategoryBySlug(slug: string) {
    if (isMockMode) return null;
    throw new Error("DB repository not implemented");
  },

  async getProviders() {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },

  async getProviderBySlug(slug: string) {
    if (isMockMode) return null;
    throw new Error("DB repository not implemented");
  },

  async getEntities(filters?: EntityFilters) {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },

  async getEntityBySlug(slug: string) {
    if (isMockMode) return null;
    throw new Error("DB repository not implemented");
  },

  async getEntityById(id: string) {
    if (isMockMode) return null;
    throw new Error("DB repository not implemented");
  },

  async getEntitiesByCategory(categorySlug: string) {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },

  async getPublishedEntities() {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },

  async searchEntities(query: string) {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },

  async getMetricsDaily(entityId: string, days?: number) {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },

  async getLatestMetrics(entityId: string) {
    if (isMockMode) return null;
    throw new Error("DB repository not implemented");
  },

  async getLeaderboard(categorySlug?: string, limit?: number) {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },

  async getMovement(entityId: string, period: "1d" | "7d" | "30d" | "90d") {
    if (isMockMode) return null;
    throw new Error("DB repository not implemented");
  },

  async getAttribution(entityId: string, period: string) {
    if (isMockMode) return null;
    throw new Error("DB repository not implemented");
  },

  async getBenchmarks(entityId: string) {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },

  async getPaidTiers(entityId: string) {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },

  async getComparisonPages() {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },

  async getComparisonPageBySlug(slug: string) {
    if (isMockMode) return null;
    throw new Error("DB repository not implemented");
  },

  async getOffers() {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },

  async getOfferById(id: string) {
    if (isMockMode) return null;
    throw new Error("DB repository not implemented");
  },

  async recordClick(click) {
    if (isMockMode) return;
    throw new Error("DB repository not implemented");
  },

  async getCatalogDaily(days?: number) {
    if (isMockMode) return [];
    throw new Error("DB repository not implemented");
  },
};