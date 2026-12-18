import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import * as seed from "@/data/seed";
import { getRepository } from "@/lib/repo/factory";
import { dbRepository } from "./repository";
import { inspectDatabase } from "./check";
import { getDatabase } from "./client";
import { randomUUID } from "node:crypto";
import { appendDecision, reviewHistory } from "./editorial";
import { user } from "./admin-schema";
import { approveWithAssistant, catalogDesk, changeCatalog, EditorialConflict } from "./publication";
import { finishRun } from "./refresh";
import { refreshRuns } from "./schema";
import { saveRankings } from "./history";
import { clicks, entities, catalogDaily, metricsDaily } from "./schema";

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
    expect(latest).toEqual({ ...seed.metricsDaily.find(row => row.entityId === first.id),
      source: "FreeRank demo fixtures", sourceUrl: "file:///data/seed/metrics-daily.json" });
    expect(await repo.getMetricsDaily(first.id)).toHaveLength(1);
    expect(await repo.getMovement(first.id, "7d")).toBeNull();
    expect(await repo.getAttribution(first.id, "1d")).toEqual(latest?.attribution);
    expect(await repo.getCatalogDaily()).toEqual(seed.catalogDaily);
    const window = await repo.getChangeWindow(seed.catalogDaily[0].date, seed.catalogDaily[1].date);
    expect(window.metrics).toHaveLength(seed.metricsDaily.length);
    expect(window.baseline).toBe(false);
    expect(window.unranked).toEqual([]);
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

  it("records full daily rankings atomically and rejects conflicting retries", async () => {
    const instant = "2026-12-10T12:00:00Z";
    const input = seed.entities.filter(row => row.isPublished).map(({ id, name, providerId, categoryId, downloads }) => ({
      id, name, providerId, categoryId,
      signals: { downloads: { value: downloads, source: "test", sourceUrl: "https://example.org", asOf: instant, ingestedAt: instant } },
    }));
    await expect(getDatabase().transaction(async tx => {
      const now = new Date(instant);
      await expect(saveRankings(tx, input.slice(1), now)).rejects.toThrow("full published");
      expect(await saveRankings(tx, input, now)).toBe(input.length);
      expect(await saveRankings(tx, input, now)).toBe(0);
      const changed = structuredClone(input);
      changed[0].signals.downloads.value++;
      await expect(saveRankings(tx, changed, now)).rejects.toThrow("Conflicting");
      expect(await saveRankings(tx, changed, new Date("2026-12-11T12:00:00Z"))).toBe(input.length);
      const date = new Date("2026-12-10");
      const metrics = await tx.select().from(metricsDaily).where(eq(metricsDaily.date, date));
      expect(metrics).toHaveLength(input.length);
      expect(new Set(metrics.map(row => row.rank)).size).toBe(input.length);
      expect(metrics[0].inputs).toMatchObject({ signals: { downloads: { source: "test" } } });
      const [snapshot] = await tx.select().from(catalogDaily).where(eq(catalogDaily.date, date));
      expect(snapshot).toMatchObject({ added: 0, removed: 0, published: input.length });
      const { id, slug } = seed.entities.filter(row => row.isPublished)[0];
      const summary = { unranked: [{ id, slug }], sources: { test: "ok" as const },
        missing: [], alerts: [], ranked: input.length - 1 };
      async function refresh(day: string) {
        const startedAt = new Date(day);
        const [run] = await tx.insert(refreshRuns).values({ startedAt, status: "running" }).returning();
        return finishRun(tx, run.id, { status: "success", summary }, input.slice(1), startedAt);
      }
      expect(await refresh("2026-12-12")).toBe("success");
      expect(await refresh("2026-12-12")).toBe("skipped");
      expect(await refresh("2026-12-13")).toBe("success");
      const [next] = await tx.select().from(catalogDaily).where(eq(catalogDaily.date, new Date("2026-12-13")));
      expect(next).toMatchObject({ added: 0, removed: 0, published: input.length });
      throw new Error("Rollback history test");
    })).rejects.toThrow("Rollback history test");
  });

  it("preserves both decisions and rejects stale editorial changes", async () => {
    await expect(getDatabase().transaction(async tx => {
      const actorId = randomUUID();
      const email = actorId + "@example.test";
      await tx.insert(user).values({ id: actorId, email, name: "Test editor", emailVerified: true });
      const identity = randomUUID();
      const entry = { identity, actorId, name: "Demo model", previousId: 0, decision: "Held" as const };
      expect(await appendDecision(entry, tx)).toBe(true);
      const held = (await reviewHistory([identity], tx)).latest.get(identity);
      if (!held) throw new Error("Missing decision");
      expect(await appendDecision({ ...entry, decision: "Approved" }, tx)).toBe(false);
      expect(await appendDecision({ ...entry, decision: "Approved", previousId: held.id }, tx)).toBe(true);
      const history = await reviewHistory([identity], tx);
      expect(history.latest.get(identity)?.decision).toBe("Approved");
      expect(history.recent.filter(row => row.email === email).map(row => row.event.decision)).toEqual(["Approved", "Held"]);
      throw new Error("Rollback editorial test");
    })).rejects.toThrow("Rollback editorial test");
  });

  it("keeps approval private and rolls back stale and incomplete publication changes", async () => {
    await expect(getDatabase().transaction(async tx => {
      const actorId = randomUUID();
      await tx.insert(user).values({ id: actorId, email: actorId + "@example.test", name: "Test" });
      const draft = { name: "Sample", slug: "sample-draft", category: "chat", kind: "tool",
        provider: "Sample provider", providerSlug: "sample-provider", hosting: "cloud-only",
        website: "https://example.org", source: "https://example.org/pricing", details: "Test description" };
      const current = async () => {
        const row = (await catalogDesk([], tx)).entries.find(item => item.slug === draft.slug);
        if (!row) throw new Error("Draft missing");
        return row;
      };
      const run = (action: string, selections: unknown[], data?: unknown) =>
        changeCatalog([], { action, selections, draft: data }, actorId, tx);
      const evidence = { source: "Models.dev", sourceUrl: "https://models.dev/api.json", route: "models.dev/test/one",
        asOf: "2026-01-01T12:00:00Z", ingestedAt: "2026-01-01T12:00:01Z", name: "Test", provider: "Test" };
      const importLead = (slug: string) => changeCatalog([], { action: "Created", selections: [],
        draft: { ...draft, name: slug, slug, kind: "model" }, evidence }, actorId, tx);
      await importLead("import-test");
      await expect(importLead("renamed-duplicate")).rejects.toThrow(EditorialConflict);
      const imported = (await catalogDesk([], tx)).entries.find(row => row.slug === "import-test");
      expect(imported).toMatchObject({ state: "Pending", discovery: evidence });
      await run("Created", [], draft);
      const pending = await current();
      await expect(run("Published", [pending])).rejects.toThrow(EditorialConflict);
      await expect(run("Approved", [pending, { identity: "f".repeat(64), previousId: 0 }])).rejects.toThrow(EditorialConflict);
      expect((await current()).state).toBe("Pending");
      await run("Approved", [pending]);
      const approved = await current();
      expect(approved.state).toBe("Approved");
      await expect(run("Published", [pending])).rejects.toThrow(EditorialConflict);
      await run("Published", [approved]);
      expect((await current()).state).toBe("Published");
      await run("Unpublished", [await current()]);
      await run("Archived", [await current()]);
      expect((await current()).state).toBe("Archived");
      await run("Restored", [await current()]);
      await run("Approved", [await current()]);
      await run("Edited", [await current()], { ...draft, details: "Revised" });
      expect(await current()).toMatchObject({ state: "Pending", details: "Revised" });
      throw new Error("Rollback publication test");
    })).rejects.toThrow("Rollback publication test");
  });

  it("rechecks Scout batches and records private approvals only", async () => {
    await expect(getDatabase().transaction(async tx => {
      const actorId = randomUUID();
      await tx.insert(user).values({ id: actorId, email: actorId + "@example.org", name: "Fixture" });
      const item = { identity: "d".repeat(64), status: "Matches baseline", eligible: true, curated: true,
        name: "Scout fixture", kind: "tool" as const, slug: "scout-fixture", category: "chat" as const,
        provider: "Test", providerSlug: "test", hosting: "cloud-only" as const, details: "Test", license: "",
        source: "https://example.org/pricing", website: "https://example.org" };
      const run = randomUUID();
      await tx.insert(refreshRuns).values({ id: run, status: "empty", startedAt: new Date(), finishedAt: new Date(),
        summary: { verifiedCandidates: [item.identity], sources: {}, alerts: [], missing: [], unranked: [], ranked: 0 } });
      const request = { run, scope: "all", identities: [item.identity] };
      const approve = (input: unknown) => approveWithAssistant([item], input, actorId, tx);
      await expect(approve({ ...request, run: randomUUID() })).rejects.toThrow(EditorialConflict);
      await expect(approve({ ...request, identities: ["c".repeat(64)] })).rejects.toThrow(EditorialConflict);
      expect(await approve(request)).toBe(1);
      await expect(approve(request)).rejects.toThrow(EditorialConflict);
      const desk = await catalogDesk([item], tx);
      expect(desk.entries.find(row => row.slug === item.slug)).toMatchObject({ state: "Approved", stored: false });
      expect(desk.recent[0].event).toMatchObject({ decision: "Approved", actorId });
      throw new Error("Rollback Scout test");
    })).rejects.toThrow("Rollback Scout test");
  });
});
