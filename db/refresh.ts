import { desc, eq, isNotNull, sql } from "drizzle-orm";
import { getDatabase } from "./client";
import { catalogDaily, entities, refreshRuns } from "./schema";
import { saveRankings } from "./history";
import type { Summary } from "@/lib/refresh";

type Db = ReturnType<typeof getDatabase>;
type Run = typeof refreshRuns.$inferInsert;

export function publishedRows(db: Db) {
  return db.select().from(entities).where(eq(entities.isPublished, true));
}

export async function startRun(db: Db, startedAt: Date) {
  const [run] = await db.insert(refreshRuns).values({ startedAt, status: "running" }).returning({ id: refreshRuns.id });
  return run.id;
}

export async function finishRun(db: Pick<Db, "transaction">, id: string, data: {
  status: Run["status"]; summary: Summary; discovery?: unknown; pricing?: unknown;
}, inputs: unknown, now = new Date()) {
  return db.transaction(async tx => {
    const day = new Date(now.toISOString().slice(0, 10));
    let status = data.status;
    if (status === "success") {
      await tx.execute(sql`lock table catalog_daily in share row exclusive mode`);
      const [existing] = await tx.select().from(catalogDaily).where(eq(catalogDaily.date, day));
      if (existing) status = "skipped";
      else await saveRankings(tx, inputs, now, data.summary.unranked);
    }
    const summary = { ...data.summary, ranked: status === "success" ? data.summary.ranked : 0 };
    const [saved] = await tx.update(refreshRuns).set({ ...data, summary, status, finishedAt: now })
      .where(eq(refreshRuns.id, id)).returning({ id: refreshRuns.id });
    if (!saved) throw new Error("Missing refresh run");
    return status;
  });
}

export async function monitorData(db = getDatabase()) {
  const check = await db.execute(sql`select to_regclass('public.refresh_runs') as installed`);
  if (!check.rows[0]?.installed) return null;
  return db.select({ status: refreshRuns.status, startedAt: refreshRuns.startedAt,
    finishedAt: refreshRuns.finishedAt, summary: refreshRuns.summary })
    .from(refreshRuns).orderBy(desc(refreshRuns.startedAt)).limit(100);
}

export async function latestFeed(kind: "pricing" | "discovery", db = getDatabase()) {
  const check = await db.execute(sql`select to_regclass('public.refresh_runs') as installed`);
  if (!check.rows[0]?.installed) return null;
  const [row] = await db.select({ payload: refreshRuns[kind] }).from(refreshRuns)
    .where(isNotNull(refreshRuns[kind])).orderBy(desc(refreshRuns.startedAt)).limit(1);
  return row?.payload;
}
