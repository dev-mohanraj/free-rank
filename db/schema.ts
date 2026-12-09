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
  primaryKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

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
    freeScore: integer("free_score").notNull().default(0),
    starRating: numeric("star_rating", { precision: 3, scale: 1 }).notNull().default("0"),
    downloads: integer("downloads").notNull().default(0),
    globalUsage: integer("global_usage").notNull().default(0),
    contextWindow: integer("context_window"),
    pricingUrl: text("pricing_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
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
    date: date("date").notNull(),
    freeScore: integer("free_score").notNull(),
    rank: integer("rank").notNull(),
    categoryRank: integer("category_rank").notNull(),
    catalogSize: integer("catalog_size").notNull(),
    scoreVersion: varchar("score_version", { length: 32 }).notNull(),
    downloads: integer("downloads"),
    globalUsage: integer("global_usage"),
    starRating: numeric("star_rating", { precision: 3, scale: 1 }),
    attribution: jsonb("attribution"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("metrics_daily_entity_date_idx").on(t.entityId, t.date),
    index("metrics_daily_date_idx").on(t.date),
    index("metrics_daily_rank_idx").on(t.rank),
  ]
);

export const benchmarks = pgTable(
  "benchmarks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entityId: uuid("entity_id")
      .notNull()
      .references(() => entities.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 128 }).notNull(),
    score: numeric("score", { precision: 7, scale: 2 }).notNull(),
    unit: varchar("unit", { length: 16 }).notNull().default("%"),
    sourceUrl: text("source_url"),
    asOf: date("as_of").notNull(),
  },
  (t) => [
    uniqueIndex("benchmarks_entity_name_idx").on(t.entityId, t.name),
    index("benchmarks_name_idx").on(t.name),
  ]
);

export const paidTiers = pgTable("paid_tiers", {
  id: uuid("id").primaryKey().defaultRandom(),
  entityId: uuid("entity_id")
    .notNull()
    .references(() => entities.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 128 }).notNull(),
  priceMonthly: numeric("price_monthly", { precision: 10, scale: 2 }),
  priceYearly: numeric("price_yearly", { precision: 10, scale: 2 }),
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
    referrer: text("referrer"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("clicks_offer_created_idx").on(t.offerId, t.createdAt)]
);

export const catalogDaily = pgTable("catalog_daily", {
  date: date("date").primaryKey(),
  published: integer("published").notNull(),
  added: integer("added").notNull(),
  removed: integer("removed").notNull(),
  medianScore: numeric("median_score", { precision: 5, scale: 2 }),
});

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