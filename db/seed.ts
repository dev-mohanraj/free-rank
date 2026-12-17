import { count, eq } from "drizzle-orm";
import * as fixture from "@/data/seed";
import type { createDatabase } from "./client";
import * as tables from "./schema";

const source = "FreeRank demo fixtures";

function provenance(file: string, asOf: Date) {
  return { source, sourceUrl: "file:///data/seed/" + file + ".json", asOf };
}

// Fixture exports have all been parsed by Zod before opening the transaction.
export async function seedFixtures(db: ReturnType<typeof createDatabase>) {
  const categoryIds = new Set(fixture.categories.map(category => category.id));
  for (const entity of fixture.entities) {
    const ids = [entity.categoryId, ...(entity.additionalCategoryIds ?? [])];
    if (new Set(ids).size !== ids.length || ids.some(id => !categoryIds.has(id))) {
      throw new Error("Invalid fixture category membership");
    }
  }
  return db.transaction(async tx => {
    const [existing] = await tx.select({ count: count() }).from(tables.catalogDaily)
      .where(eq(tables.catalogDaily.source, source));
    if (existing.count > 0) return "Demo fixtures already loaded";
    // Reject a non-empty target instead of merging example rows with real data.
    for (const table of [tables.categories, tables.providers, tables.offers, tables.catalogDaily]) {
      if ((await tx.select().from(table).limit(1)).length) throw new Error("Fixture seed requires an empty database");
    }
    await tx.insert(tables.categories).values(fixture.categories);
    await tx.insert(tables.providers).values(fixture.providers);
    await tx.insert(tables.entities).values(fixture.entities);
    await tx.insert(tables.metricsDaily).values(fixture.metricsDaily.map(row => ({
      ...row, ...provenance("metrics-daily", row.date), inputs: {}, breakdown: {},
    })));
    await tx.insert(tables.benchmarks).values(fixture.benchmarks.map(row => ({
      ...row, id: undefined, source, sourceUrl: row.sourceUrl ?? provenance("benchmarks", row.asOf).sourceUrl,
    })));
    await tx.insert(tables.paidTiers).values(fixture.paidTiers.map(row => ({
      ...row, ...provenance("paid-tiers", row.updatedAt),
    })));
    await tx.insert(tables.comparisonPages).values(fixture.comparisonPages);
    await tx.insert(tables.offers).values(fixture.offers);
    await tx.insert(tables.catalogDaily).values(fixture.catalogDaily.map(row => ({
      ...row, ...provenance("catalog-daily", row.date),
    })));
    return "Loaded demo fixtures";
  });
}
