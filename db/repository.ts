import { and, arrayContains, asc, desc, eq, gte, ilike, lte, or, sql } from "drizzle-orm";
import { movement, type Standing } from "@/lib/rankings";
import { runSummary } from "@/lib/refresh";
import { z } from "zod";
import type { EntityFilters, Repository } from "@/lib/repo";
import {
  benchmarkSchema, catalogDailySchema, categorySchema, clickSchema, comparisonPageSchema,
  entitySchema, metricsDailySchema, offerSchema, paidTierSchema, providerSchema,
} from "@/lib/schemas";
import { getDatabase } from "./client";
import {
  benchmarks, catalogDaily, categories, clicks, comparisonPages, entities,
  metricsDaily, offers, paidTiers, providers, refreshRuns,
} from "./schema";

const uuid = z.string().uuid();
const windowDays = z.number().int().positive();
const day = 86_400_000;
const clickInput = clickSchema.pick({ offerId: true, country: true }).strict();

// Optional Zod fields use undefined, whereas PostgreSQL represents absence as null.
function optionalFields(row: object) {
  return Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null));
}

function parseEntity(row: typeof entities.$inferSelect) {
  return entitySchema.parse({ ...optionalFields(row), repoUrl: row.repoUrl, contextWindow: row.contextWindow });
}

function entityFilters(filters: EntityFilters) {
  const conditions = [];
  if (filters.publishedOnly) conditions.push(eq(entities.isPublished, true));
  if (filters.category) {
    if (!uuid.safeParse(filters.category).success) return [sql`false`];
    conditions.push(or(eq(entities.categoryId, filters.category),
      arrayContains(entities.additionalCategoryIds, [filters.category])));
  }
  if (filters.provider) {
    if (!uuid.safeParse(filters.provider).success) return [sql`false`];
    conditions.push(eq(entities.providerId, filters.provider));
  }
  if (filters.hostingType) conditions.push(eq(providers.hostingType, filters.hostingType));
  if (filters.license) conditions.push(eq(entities.license, filters.license));
  // Unknown rights cannot satisfy either a positive or a negative rights filter.
  if (filters.commercialUse !== undefined) conditions.push(sql`false`);
  if (filters.minFreeScore !== undefined) conditions.push(gte(entities.freeScore, filters.minFreeScore));
  if (filters.maxFreeScore !== undefined) conditions.push(lte(entities.freeScore, filters.maxFreeScore));
  return conditions;
}

async function listEntities(filters: EntityFilters, query?: string, limit?: number) {
  const conditions = entityFilters(filters);
  if (query) {
    const pattern = "%" + query.replace(/[\\%_]/g, "\\$&") + "%";
    conditions.push(or(ilike(entities.name, pattern), ilike(entities.description, pattern),
      ilike(entities.shortDescription, pattern)));
  }
  const statement = getDatabase().select({ entity: entities }).from(entities)
    .innerJoin(providers, eq(entities.providerId, providers.id))
    .where(and(...conditions)).orderBy(desc(entities.freeScore), asc(entities.name), asc(entities.id));
  const rows = await (limit === undefined ? statement : statement.limit(z.number().int().nonnegative().parse(limit)));
  return rows.map(({ entity }) => parseEntity(entity));
}

async function categoryFor(slug: string) {
  const [row] = await getDatabase().select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return row ? categorySchema.parse(optionalFields(row)) : null;
}

async function metricsFor(id: string, days: number) {
  if (!uuid.safeParse(id).success) return [];
  const rows = await getDatabase().select().from(metricsDaily).where(eq(metricsDaily.entityId, id))
    .orderBy(desc(metricsDaily.date)).limit(windowDays.parse(days));
  if (!rows.length) return [];
  const cutoff = rows[0].date.getTime() - (days - 1) * day;
  return rows.filter(row => row.date.getTime() >= cutoff).map(row => metricsDailySchema.parse(optionalFields(row)));
}

export const dbRepository: Repository = {
  async getCategories() {
    const rows = await getDatabase().select().from(categories).orderBy(categories.order, categories.slug);
    return rows.map(row => categorySchema.parse(optionalFields(row)));
  },
  getCategoryBySlug: categoryFor,
  async getProviders() {
    const rows = await getDatabase().select().from(providers).orderBy(providers.name);
    return rows.map(row => providerSchema.parse(optionalFields(row)));
  },
  async getProviderBySlug(slug) {
    const [row] = await getDatabase().select().from(providers).where(eq(providers.slug, slug)).limit(1);
    return row ? providerSchema.parse(optionalFields(row)) : null;
  },
  getEntities: (filters = {}) => listEntities(filters),
  async getEntityBySlug(slug) {
    const [row] = await getDatabase().select().from(entities).where(eq(entities.slug, slug)).limit(1);
    return row ? parseEntity(row) : null;
  },
  async getEntityById(id) {
    if (!uuid.safeParse(id).success) return null;
    const [row] = await getDatabase().select().from(entities).where(eq(entities.id, id)).limit(1);
    return row ? parseEntity(row) : null;
  },
  async getEntitiesByCategory(slug) {
    const category = await categoryFor(slug);
    return category ? listEntities({ publishedOnly: true, category: category.id }) : [];
  },
  getPublishedEntities: () => listEntities({ publishedOnly: true }),
  searchEntities: query => listEntities({ publishedOnly: true }, query),
  async getChangeWindow(date, previous) {
    const db = getDatabase();
    const [rows, runs, earlier] = await Promise.all([
      db.select().from(metricsDaily).where(or(eq(metricsDaily.date, date),
        previous ? eq(metricsDaily.date, previous) : undefined)),
      db.select({ finished: refreshRuns.finishedAt, summary: refreshRuns.summary }).from(refreshRuns)
        .where(and(eq(refreshRuns.status, "success"), gte(refreshRuns.finishedAt, previous ?? date),
          lte(refreshRuns.finishedAt, new Date(+date + day - 1)))),
      db.select({ date: catalogDaily.date }).from(catalogDaily).orderBy(asc(catalogDaily.date)).limit(1),
    ]);
    const unranked = runs.flatMap(run => {
      const parsed = runSummary.safeParse(run.summary);
      if (!run.finished || !parsed.success) return [];
      const date = new Date(run.finished.toISOString().slice(0, 10));
      return parsed.data.unranked.map(({ id }) => ({ id, date }));
    });
    return { metrics: rows.filter(row => row.source && row.sourceUrl).map(row => metricsDailySchema.parse(optionalFields(row))),
      unranked, baseline: earlier.length > 0 && +earlier[0].date === +date };
  },
  async getStandings() {
    const standings = new Map<string, Standing>();
    const [latest] = await getDatabase().select({ date: catalogDaily.date }).from(catalogDaily)
      .orderBy(desc(catalogDaily.date)).limit(1);
    if (!latest) return standings;
    const rows = await getDatabase().select({
      metric: metricsDaily,
      first: sql<boolean>`not exists (select 1 from metrics_daily old where old.entity_id = ${metricsDaily.entityId} and old.date < ${metricsDaily.date})`,
    }).from(metricsDaily).innerJoin(entities, eq(entities.id, metricsDaily.entityId))
      .where(and(eq(entities.isPublished, true), lte(metricsDaily.date, latest.date),
        gte(metricsDaily.date, new Date(+latest.date - day)))).orderBy(asc(metricsDaily.date));
    const previous = new Map<string, ReturnType<typeof metricsDailySchema.parse>>();
    for (const { metric, first } of rows) {
      if (!metric.source || !metric.sourceUrl) continue;
      const row = metricsDailySchema.parse(optionalFields(metric));
      if (+row.date !== +latest.date) previous.set(row.entityId, row);
      else standings.set(row.entityId, { rank: row.rank, freeScore: row.freeScore, date: row.date,
        scoreVersion: row.scoreVersion, source: row.source, movement: movement(row, previous.get(row.entityId), first) });
    }
    return standings;
  },
  getMetricsDaily: (id, days = 90) => metricsFor(id, days),
  async getLatestMetrics(id) {
    return (await metricsFor(id, 1))[0] ?? null;
  },
  async getLeaderboard(slug, limit = 10) {
    const category = slug ? await categoryFor(slug) : null;
    if (slug && !category) return [];
    return listEntities({ publishedOnly: true, category: category?.id }, undefined, limit);
  },
  async getMovement(id, period) {
    const days = { "1d": 1, "7d": 7, "30d": 30, "90d": 90 }[period];
    const rows = await metricsFor(id, days + 1);
    const latest = rows[0];
    const previous = rows.at(-1);
    if (!latest || !previous || latest.scoreVersion !== previous.scoreVersion ||
      latest.date.getTime() - previous.date.getTime() !== days * day) return null;
    return previous.rank - latest.rank;
  },
  async getAttribution(id, period) {
    if (period !== "1d") return null;
    return (await metricsFor(id, 1))[0]?.attribution ?? null;
  },
  async getBenchmarks(id) {
    if (!uuid.safeParse(id).success) return [];
    const rows = await getDatabase().select().from(benchmarks).where(eq(benchmarks.entityId, id)).orderBy(benchmarks.id);
    return rows.map(row => benchmarkSchema.parse(row));
  },
  async getPaidTiers(id) {
    if (!uuid.safeParse(id).success) return [];
    const rows = await getDatabase().select().from(paidTiers)
      .where(and(eq(paidTiers.entityId, id), eq(paidTiers.isActive, true))).orderBy(paidTiers.priceMonthly);
    return rows.map(row => paidTierSchema.parse(optionalFields(row)));
  },
  async getComparisonPages() {
    const rows = await getDatabase().select().from(comparisonPages)
      .where(eq(comparisonPages.status, "published")).orderBy(comparisonPages.slug);
    return rows.map(row => comparisonPageSchema.parse(optionalFields(row)));
  },
  async getComparisonPageBySlug(slug) {
    const [row] = await getDatabase().select().from(comparisonPages)
      .where(and(eq(comparisonPages.slug, slug), eq(comparisonPages.status, "published"))).limit(1);
    return row ? comparisonPageSchema.parse(optionalFields(row)) : null;
  },
  async getOffers() {
    const rows = await getDatabase().select().from(offers).where(eq(offers.isActive, true)).orderBy(offers.slug);
    return rows.map(row => offerSchema.parse(row));
  },
  async getOfferById(id) {
    if (!uuid.safeParse(id).success) return null;
    const [row] = await getDatabase().select().from(offers).where(eq(offers.id, id)).limit(1);
    return row ? offerSchema.parse(row) : null;
  },
  async recordClick(input) {
    await getDatabase().insert(clicks).values(clickInput.parse(input));
  },
  async getCatalogDaily(days = 90) {
    const rows = await getDatabase().select().from(catalogDaily).orderBy(desc(catalogDaily.date)).limit(windowDays.parse(days));
    if (!rows.length) return [];
    const cutoff = rows[0].date.getTime() - (days - 1) * day;
    return rows.filter(row => row.date.getTime() >= cutoff).map(row => catalogDailySchema.parse(optionalFields(row)));
  },
};
