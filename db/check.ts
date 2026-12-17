import { count, eq } from "drizzle-orm";
import type { createDatabase } from "./client";
import * as tables from "./schema";

export async function inspectDatabase(db: ReturnType<typeof createDatabase>) {
  const definitions = [
    tables.categories, tables.providers, tables.entities, tables.metricsDaily, tables.benchmarks,
    tables.paidTiers, tables.comparisonPages, tables.catalogDaily, tables.offers, tables.clicks,
  ];
  // Select the declared columns, without loading any records or returning any secrets.
  await Promise.all(definitions.map(table => db.select().from(table).limit(0)));
  const [published] = await db.select({ count: count() }).from(tables.entities)
    .where(eq(tables.entities.isPublished, true));
  const [fixtures] = await db.select({ count: count() }).from(tables.catalogDaily)
    .where(eq(tables.catalogDaily.source, "FreeRank demo fixtures"));
  return { tables: definitions.length, published: published.count, hasFixtures: fixtures.count > 0 };
}
