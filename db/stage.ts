import { and, eq } from "drizzle-orm";
import type { ReviewBatch } from "@/src/features/ingestion/review";
import type { createDatabase } from "./client";
import { catalogObservations, categories, entities, providers } from "./schema";

// A review refresh can create drafts and append evidence. Publication is a separate operation.
export async function stageCatalog(db: ReturnType<typeof createDatabase>, batch: ReviewBatch) {
  if (!batch.drafts.length) throw new Error("No reviewed models");
  return db.transaction(async tx => {
    await tx.insert(categories).values({ slug: "text", name: "Text", description: "Generate and revise text." })
      .onConflictDoNothing({ target: categories.slug });
    await tx.insert(providers).values({ slug: "openrouter", name: "OpenRouter",
      hostingType: "cloud-only", website: "https://openrouter.ai" })
      .onConflictDoNothing({ target: providers.slug });
    const [category] = await tx.select().from(categories).where(eq(categories.slug, "text"));
    const [provider] = await tx.select().from(providers).where(eq(providers.slug, "openrouter"));
    if (provider.hostingType !== "cloud-only") throw new Error("Provider mismatch");
    let inserted = 0;
    for (const draft of batch.drafts) {
      const { listing, slug, name, license, route, hubId } = draft;
      const website = "https://openrouter.ai/" + route;
      const docsUrl = "https://huggingface.co/" + hubId;
      const [created] = await tx.insert(entities).values({
        slug, name, kind: "model", description: listing.name, website, docsUrl,
        license, providerId: provider.id, categoryId: category.id, isPublished: false,
        contextWindow: listing.contextWindow,
      }).onConflictDoNothing({ target: entities.slug }).returning();
      const entity = created ?? (await tx.select().from(entities).where(eq(entities.slug, slug)))[0];
      if (entity.providerId !== provider.id || entity.website !== website || entity.docsUrl !== docsUrl ||
        entity.kind !== "model" || entity.categoryId !== category.id || entity.license !== license) {
        throw new Error("Existing catalog identity differs from reviewed mapping");
      }
      const date = new Date(listing.asOf.slice(0, 10) + "T00:00:00Z");
      const [existing] = await tx.select().from(catalogObservations).where(and(
        eq(catalogObservations.entityId, entity.id), eq(catalogObservations.date, date)));
      if (existing) {
        if (existing.route !== route) throw new Error("Route changed within a snapshot day");
        continue;
      }
      await tx.insert(catalogObservations).values({
        entityId: entity.id, route, date, facts: draft,
        source: listing.source, sourceUrl: listing.sourceUrl,
        asOf: new Date(listing.asOf), ingestedAt: new Date(listing.ingestedAt),
      });
      inserted++;
    }
    return inserted;
  });
}
