import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import * as seed from "@/data/seed";
import { getRepository } from "@/lib/repo/factory";
import { dbRepository } from "./repository";
import { inspectDatabase } from "./check";
import { getDatabase } from "./client";
import { clicks, entities } from "./schema";

// This suite writes a click, and must only run on a dedicated fixture database.
const enabled = process.env.RUN_DB_TESTS === "true";
describe.runIf(enabled)("PostgreSQL fixture contract", () => {
  const repo = getRepository();
  const first = seed.entities[0];
  beforeAll(async () => {
    if (process.env.DB_FIXTURES !== "true" || process.env.VERCEL || !(await inspectDatabase(getDatabase())).hasFixtures) {
      throw new Error("Database tests require a dedicated DB_FIXTURES=true database seeded with pnpm db:seed");
    }
  });
  afterAll(async () => {
    if (process.env.DATABASE_URL) await getDatabase().$client.end();
  });

  it("uses the real repository and handles nullable fields and provider joins", async () => {
    expect(repo).toBe(dbRepository);
    expect(await repo.getCategories()).toHaveLength(seed.categories.length);
    expect(await repo.getProviders()).toHaveLength(seed.providers.length);
    expect(await repo.getCategoryBySlug("developer")).toEqual(seed.categories.find(row => row.slug === "developer"));
    expect(await repo.getProviderBySlug("openrouter")).toEqual(seed.providers.find(row => row.slug === "openrouter"));
    expect(await repo.getEntityBySlug(first.slug)).toMatchObject(first);
    expect(await repo.getEntityById(first.id)).toMatchObject(first);
    expect(await repo.getEntityById("invalid")).toBeNull();
    expect(await repo.getPublishedEntities()).toHaveLength(seed.entities.filter(row => row.isPublished).length);
    const downloadable = await repo.getEntities({ hostingType: "downloadable" });
    expect(downloadable.length).toBeGreaterThan(0);
    expect(downloadable.every(row => seed.providers.some(provider =>
      provider.id === row.providerId && provider.hostingType === "downloadable"))).toBe(true);
    expect(await repo.getEntities({ commercialUse: true })).toEqual([]);
  });

  it("filters, searches literal strings and bounds the leaderboard", async () => {
    expect(await repo.getEntitiesByCategory("missing")).toEqual([]);
    expect(await repo.getEntitiesByCategory("video")).toHaveLength(2);
    expect(await repo.searchEntities("QWEN")).toHaveLength(2);
    expect(await repo.searchEntities("%_")).toEqual([]);
    expect(await repo.getLeaderboard("developer", 1)).toHaveLength(1);
    expect(await repo.getLeaderboard("missing")).toEqual([]);
    expect((await repo.getEntities({ minFreeScore: 90 })).every(row => row.freeScore >= 90)).toBe(true);
  });

  it("round-trips decimal scores and secondary memberships without persisting a test edit", async () => {
    const db = getDatabase();
    const extra = seed.categories.find(c => c.id !== first.categoryId);
    if (!extra) throw new Error("Expected another category");
    await expect(db.transaction(async tx => {
      const [row] = await tx.update(entities).set({ freeScore: 81.3, additionalCategoryIds: [extra.id] })
        .where(eq(entities.id, first.id)).returning();
      expect(row.freeScore).toBe(81.3);
      expect(row.additionalCategoryIds).toEqual([extra.id]);
      throw new Error("Rollback test update");
    })).rejects.toThrow("Rollback test update");
    expect((await repo.getEntityById(first.id))?.freeScore).toBe(first.freeScore);
  });

  it("returns typed snapshots and avoids movement without a comparable day", async () => {
    const latest = await repo.getLatestMetrics(first.id);
    expect(latest).toEqual(seed.metricsDaily.find(row => row.entityId === first.id));
    expect(await repo.getMetricsDaily(first.id)).toHaveLength(1);
    expect(await repo.getMovement(first.id, "7d")).toBeNull();
    expect(await repo.getAttribution(first.id, "1d")).toEqual(latest?.attribution);
    expect(await repo.getCatalogDaily()).toEqual(seed.catalogDaily);
    expect(await repo.getBenchmarks(first.id)).toEqual(seed.benchmarks.filter(row => row.entityId === first.id));
    const tier = seed.paidTiers[0];
    expect(await repo.getPaidTiers(tier.entityId)).toContainEqual(tier);
  });

  it("loads published comparisons and records only allowed click fields", async () => {
    expect(process.env.DB_FIXTURES).toBe("true");
    const [pair] = await repo.getComparisonPages();
    expect(await repo.getComparisonPageBySlug(pair.slug)).toEqual(pair);
    const [offer] = await repo.getOffers();
    expect(await repo.getOfferById("invalid")).toBeNull();
    expect(await repo.getOfferById(offer.id)).toEqual(offer);
    const click = { offerId: offer.id, country: "IN" };
    await expect(repo.recordClick({ ...click, email: "invalid" } as typeof click)).rejects.toThrow();
    await repo.recordClick(click);
    const records = await getDatabase().select().from(clicks).where(eq(clicks.offerId, offer.id));
    expect(records).toContainEqual({ ...click, id: expect.any(String), createdAt: expect.any(Date) });
  });
});
