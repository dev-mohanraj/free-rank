import type {
  Entity,
  Category,
  Provider,
  MetricsDaily,
  Benchmark,
  PaidTier,
  ComparisonPage,
  Offer,
  Click,
  CatalogDaily,
} from "@/lib/schemas";

export interface Repository {
  // Categories
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | null>;

  // Providers
  getProviders(): Promise<Provider[]>;
  getProviderBySlug(slug: string): Promise<Provider | null>;

  // Entities
  getEntities(filters?: EntityFilters): Promise<Entity[]>;
  getEntityBySlug(slug: string): Promise<Entity | null>;
  getEntityById(id: string): Promise<Entity | null>;
  getEntitiesByCategory(categorySlug: string): Promise<Entity[]>;
  getPublishedEntities(): Promise<Entity[]>;
  searchEntities(query: string): Promise<Entity[]>;

  // Metrics & Snapshots
  getChangeWindow(date: Date, previous?: Date): Promise<{
    metrics: MetricsDaily[];
    unranked: { date: Date; id: string }[];
    baseline: boolean;
  }>;
  getStandings(): Promise<Map<string, import("../rankings").Standing>>;
  getMetricsDaily(entityId: string, days?: number): Promise<MetricsDaily[]>;
  getLatestMetrics(entityId: string): Promise<MetricsDaily | null>;
  getLeaderboard(categorySlug?: string, limit?: number): Promise<Entity[]>;
  getMovement(entityId: string, period: "1d" | "7d" | "30d" | "90d"): Promise<number | null>;
  getAttribution(entityId: string, period: string): Promise<Record<string, number> | null>;

  // Benchmarks
  getBenchmarks(entityId: string): Promise<Benchmark[]>;

  // Paid Tiers
  getPaidTiers(entityId: string): Promise<PaidTier[]>;

  // Comparison Pages
  getComparisonPages(): Promise<ComparisonPage[]>;
  getComparisonPageBySlug(slug: string): Promise<ComparisonPage | null>;

  // Offers & Clicks
  getOffers(): Promise<Offer[]>;
  getOfferById(id: string): Promise<Offer | null>;
  recordClick(click: Omit<Click, "id" | "createdAt">): Promise<void>;

  // Catalog Stats
  getCatalogDaily(days?: number): Promise<CatalogDaily[]>;
}

export interface EntityFilters {
  category?: string;
  provider?: string;
  hostingType?: "downloadable" | "cloud-only" | "inbuilt";
  license?: string;
  commercialUse?: boolean;
  minFreeScore?: number;
  maxFreeScore?: number;
  publishedOnly?: boolean;
}

export const repositoryKey = Symbol("repository");