import {
  pgTable,
  uuid,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  date,
  numeric,
  jsonb,
  uniqueIndex,
  index,
  bigint,
  check,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

function evidence() {
  return {
    source: text("source").notNull(),
    sourceUrl: text("source_url").notNull(),
    asOf: timestamp("as_of", { withTimezone: true }).notNull(),
    ingestedAt: timestamp("ingested_at", { withTimezone: true }).notNull().defaultNow(),
  };
}

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 128 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 64 }),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const providers = pgTable("providers", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 128 }).notNull(),
  website: text("website"),
  logo: text("logo"),
  hostingType: varchar("hosting_type", { length: 32 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const entities = pgTable(
  "entities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 128 }).notNull().unique(),
    name: varchar("name", { length: 256 }).notNull(),
    kind: varchar("kind", { length: 8 }).notNull(),
    additionalCategoryIds: uuid("additional_category_ids").array().notNull().default([]),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    providerId: uuid("provider_id")
      .notNull()
      .references(() => providers.id, { onDelete: "restrict" }),
    description: text("description").notNull(),
    shortDescription: varchar("short_description", { length: 280 }),
    website: text("website"),
    docsUrl: text("docs_url"),
    repoUrl: text("repo_url"),
    license: varchar("license", { length: 128 }),
    isPublished: boolean("is_published").notNull().default(false),
    freeScore: numeric("free_score", { precision: 4, scale: 1, mode: "number" }).notNull().default(0),
    starRating: numeric("star_rating", { precision: 3, scale: 1, mode: "number" }).notNull().default(0),
    downloads: bigint("downloads", { mode: "number" }).notNull().default(0),
    globalUsage: bigint("global_usage", { mode: "number" }).notNull().default(0),
    contextWindow: integer("context_window"),
    pricingUrl: text("pricing_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("entity_kind", sql`${t.kind} in ('model', 'tool')`),
    check("entity_score", sql`${t.freeScore} between 0 and 100`),
    check("entity_counts", sql`${t.downloads} >= 0 and ${t.globalUsage} >= 0`),
    uniqueIndex("entities_category_slug_idx").on(t.categoryId, t.slug),
    index("entities_provider_idx").on(t.providerId),
    index("entities_published_score_idx").on(t.isPublished, t.freeScore),
  ]
);

export const metricsDaily = pgTable(
  "metrics_daily",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entityId: uuid("entity_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    date: date("date", { mode: "date" }).notNull(),
    freeScore: numeric("free_score", { precision: 4, scale: 1, mode: "number" }).notNull(),
    rank: integer("rank").notNull(),
    categoryRank: integer("category_rank").notNull(),
    catalogSize: integer("catalog_size").notNull(),
    scoreVersion: varchar("score_version", { length: 32 }).notNull(),
    downloads: bigint("downloads", { mode: "number" }),
    globalUsage: bigint("global_usage", { mode: "number" }),
    starRating: numeric("star_rating", { precision: 3, scale: 1, mode: "number" }),
    ...evidence(),
    inputs: jsonb("inputs").notNull(),
    breakdown: jsonb("breakdown").notNull(),
    attribution: jsonb("attribution"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("metric_score", sql`${t.freeScore} between 0 and 100`),
    check("metric_ranks", sql`${t.rank} >= 1 and ${t.categoryRank} >= 1 and ${t.catalogSize} >= ${t.rank}`),
    check("metric_counts", sql`${t.downloads} >= 0 and ${t.globalUsage} >= 0`),
    uniqueIndex("metrics_daily_entity_date_idx").on(t.entityId, t.date),
    index("metrics_daily_date_idx").on(t.date),
    index("metrics_daily_rank_idx").on(t.rank),
  ]
);

export const benchmarks = pgTable(
  "benchmarks",
  {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    entityId: uuid("entity_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 128 }).notNull(),
    score: numeric("score", { precision: 7, scale: 2, mode: "number" }).notNull(),
    unit: varchar("unit", { length: 16 }).notNull().default("%"),
    ...evidence(),
  },
  (t) => [
    uniqueIndex("benchmarks_entity_name_idx").on(t.entityId, t.name),
    index("benchmarks_name_idx").on(t.name),
  ]
);

export const paidTiers = pgTable("paid_tiers", {
  ...evidence(),
  id: uuid("id").primaryKey().defaultRandom(),
  entityId: uuid("entity_id")
    .notNull()
    .references(() => entities.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 128 }).notNull(),
  priceMonthly: numeric("price_monthly", { precision: 10, scale: 2, mode: "number" }),
  priceYearly: numeric("price_yearly", { precision: 10, scale: 2, mode: "number" }),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  limits: jsonb("limits").notNull().default({}),
  features: text("features").array().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const comparisonPages = pgTable("comparison_pages", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 256 }).notNull().unique(),
  entityAId: uuid("entity_a_id")
    .notNull()
    .references(() => entities.id, { onDelete: "cascade" }),
  entityBId: uuid("entity_b_id")
    .notNull()
    .references(() => entities.id, { onDelete: "cascade" }),
  verdict: text("verdict"),
  status: varchar("status", { length: 16 }).notNull().default("draft"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const offers = pgTable("offers", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 128 }).notNull().unique(),
  label: varchar("label", { length: 128 }).notNull(),
  url: text("url").notNull(),
  type: varchar("type", { length: 16 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  allowedHosts: text("allowed_hosts").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const clicks = pgTable(
  "clicks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    offerId: uuid("offer_id")
      .notNull()
      .references(() => offers.id, { onDelete: "cascade" }),
    country: varchar("country", { length: 2 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("clicks_offer_created_idx").on(t.offerId, t.createdAt)]
);

export const catalogDaily = pgTable("catalog_daily", {
  ...evidence(),
  date: date("date", { mode: "date" }).primaryKey(),
  published: integer("published").notNull(),
  added: integer("added").notNull(),
  removed: integer("removed").notNull(),
  medianScore: numeric("median_score", { precision: 5, scale: 2, mode: "number" }),
});

// Evidence is captured separately from ranked metrics. Drafts have no verified score.
export const catalogObservations = pgTable("catalog_observations", {
  id: uuid("id").primaryKey().defaultRandom(),
  entityId: uuid("entity_id").notNull().references(() => entities.id, { onDelete: "restrict" }),
  date: date("date", { mode: "date" }).notNull(),
  route: text("route").notNull(),
  facts: jsonb("facts").notNull(),
  ...evidence(),
}, table => [
  uniqueIndex("observation_entity_day").on(table.entityId, table.date),
  uniqueIndex("observation_route_day").on(table.route, table.date),
]);

// Relations
export const categoriesRelations = relations(categories, ({ many }) => ({
  entities: many(entities),
}));

export const providersRelations = relations(providers, ({ many }) => ({
  entities: many(entities),
}));

export const entitiesRelations = relations(entities, ({ one, many }) => ({
  category: one(categories, { fields: [entities.categoryId], references: [categories.id] }),
  provider: one(providers, { fields: [entities.providerId], references: [providers.id] }),
  metricsDaily: many(metricsDaily),
  benchmarks: many(benchmarks),
  paidTiers: many(paidTiers),
  comparisonPagesAsA: many(comparisonPages, { relationName: "entityA" }),
  comparisonPagesAsB: many(comparisonPages, { relationName: "entityB" }),
}));

export const metricsDailyRelations = relations(metricsDaily, ({ one }) => ({
  entity: one(entities, { fields: [metricsDaily.entityId], references: [entities.id] }),
}));

export const benchmarksRelations = relations(benchmarks, ({ one }) => ({
  entity: one(entities, { fields: [benchmarks.entityId], references: [entities.id] }),
}));

export const paidTiersRelations = relations(paidTiers, ({ one }) => ({
  entity: one(entities, { fields: [paidTiers.entityId], references: [entities.id] }),
}));

export const comparisonPagesRelations = relations(comparisonPages, ({ one }) => ({
  entityA: one(entities, { fields: [comparisonPages.entityAId], references: [entities.id], relationName: "entityA" }),
  entityB: one(entities, { fields: [comparisonPages.entityBId], references: [entities.id], relationName: "entityB" }),
}));

export const offersRelations = relations(offers, ({ many }) => ({
  clicks: many(clicks),
}));

export const clicksRelations = relations(clicks, ({ one }) => ({
  offer: one(offers, { fields: [clicks.offerId], references: [offers.id] }),
}));

export type Category = typeof categories.$inferSelect;
export type Provider = typeof providers.$inferSelect;
export type Entity = typeof entities.$inferSelect;
export type MetricsDaily = typeof metricsDaily.$inferSelect;
export type Benchmark = typeof benchmarks.$inferSelect;
export type PaidTier = typeof paidTiers.$inferSelect;
export type ComparisonPage = typeof comparisonPages.$inferSelect;
export type Offer = typeof offers.$inferSelect;
export type Click = typeof clicks.$inferSelect;
export type CatalogDaily = typeof catalogDaily.$inferSelect;

export * from "./admin-schema";

export const refreshRuns = pgTable("refresh_runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  status: text("status").notNull(),
  summary: jsonb("summary"),
  pricing: jsonb("pricing"),
  discovery: jsonb("discovery"),
}, t => [
  index("refresh_runs_started").on(t.startedAt),
  check("refresh_status", sql`${t.status} in ('running','failed','empty','success','skipped')`),
]);
