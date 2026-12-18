import { isDeepStrictEqual } from "node:util";
import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import { scoreCatalog } from "@/lib/free-score";
import type { createDatabase } from "./client";
import { runSummary, type Summary } from "@/lib/refresh";
import { catalogDaily, entities, metricsDaily, refreshRuns } from "./schema";

export async function saveRankings(db: Pick<ReturnType<typeof createDatabase>, "transaction">, input: unknown, now = new Date(), unranked: Summary["unranked"] = []) {
  const rows = scoreCatalog(input);
  const date = new Date(now.toISOString().slice(0, 10) + "T00:00:00Z");
  const evidence = {
    source: "FreeRank " + rows[0].version, sourceUrl: "https://freerank.dev/methodology",
    asOf: now, ingestedAt: now,
  };
  const metrics = rows.map(row => {
    if (Object.values(row.signals).some(signal => Date.parse(signal.ingestedAt) > now.getTime())) {
      throw new Error("Future observation");
    }
    return {
      ...evidence, entityId: row.id, date, rank: row.rank, categoryRank: row.categoryRank,
      catalogSize: rows.length, freeScore: row.score, scoreVersion: row.version,
      downloads: row.signals.downloads?.value, globalUsage: row.signals.tokens?.value,
      inputs: { name: row.name, categoryId: row.categoryId, providerId: row.providerId,
        signals: row.signals, weights: row.weights },
      breakdown: row.breakdown,
    };
  });
  return db.transaction(async tx => {
    await tx.execute(sql`lock table catalog_daily in share row exclusive mode`);
    await tx.execute(sql`lock table entities in share row exclusive mode`);
    const published = await tx.select({ id: entities.id, slug: entities.slug, name: entities.name,
      categoryId: entities.categoryId, providerId: entities.providerId })
      .from(entities).where(eq(entities.isPublished, true));
    const current = new Map(published.map(entity => [entity.id, entity]));
    const excluded = new Set(unranked.map(entry => entry.id));
    if (excluded.size !== unranked.length || unranked.some(entry => current.get(entry.id)?.slug !== entry.slug) ||
      current.size !== rows.length + excluded.size || rows.some(row => {
      if (excluded.has(row.id)) return true;
      const entity = current.get(row.id);
      return !entity || entity.providerId !== row.providerId ||
        entity.categoryId !== row.categoryId || entity.name !== row.name;
    })) throw new Error("Expected the full published catalog");
    const [latest] = await tx.select().from(catalogDaily).orderBy(desc(catalogDaily.date)).limit(1);
    if (latest && latest.date > date) throw new Error("Backdated snapshot");
    const prior = latest ? await tx.select().from(metricsDaily).where(eq(metricsDaily.date, latest.date)) : [];
    const previous = new Map(prior.map(item => [item.entityId, item]));
    const priorMembers = new Set(previous.keys());
    if (latest && previous.size !== latest.published) {
      const [run] = await tx.select({ summary: refreshRuns.summary }).from(refreshRuns).where(and(
        eq(refreshRuns.status, "success"), gte(refreshRuns.finishedAt, latest.date),
        lt(refreshRuns.finishedAt, new Date(+latest.date + 86400000))));
      const report = runSummary.parse(run?.summary);
      for (const row of report.unranked) priorMembers.add(row.id);
      if (priorMembers.size !== latest.published || report.ranked !== previous.size) throw new Error("Incomplete prior snapshot");
    }
    if (latest?.date.getTime() === date.getTime()) {
      if (priorMembers.size !== current.size || published.some(row => !priorMembers.has(row.id)) || previous.size !== metrics.length || metrics.some(metric => {
        const saved = previous.get(metric.entityId);
        return !saved || saved.scoreVersion !== metric.scoreVersion || saved.rank !== metric.rank ||
          saved.categoryRank !== metric.categoryRank || saved.freeScore !== metric.freeScore ||
          !isDeepStrictEqual(saved.inputs, metric.inputs);
      })) throw new Error("Conflicting daily snapshot");
      return 0;
    }
    const scores = metrics.map(row => row.freeScore).sort((a, b) => a - b);
    const middle = Math.floor(scores.length / 2);
    await tx.insert(catalogDaily).values({
      ...evidence, date, published: current.size,
      added: published.filter(row => !priorMembers.has(row.id)).length,
      removed: [...priorMembers].filter(id => !current.has(id)).length,
      medianScore: (scores[middle] + scores[Math.floor((scores.length - 1) / 2)]) / 2,
    });
    for (let i = 0; i < metrics.length; i += 500) await tx.insert(metricsDaily).values(metrics.slice(i, i + 500));
    for (const row of rows) {
      await tx.update(entities).set({ freeScore: row.score, updatedAt: now }).where(eq(entities.id, row.id));
    }
    return metrics.length;
  });
}
