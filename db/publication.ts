import { createHash } from "node:crypto";
import { botRequest, reviewPlan } from "@/lib/assistant";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { allowed, changeSchema, discoveryEvidence, type DiscoveryEvidence, draftSchema, sections, type Candidate, type Draft, type State } from "@/lib/publication";
import { getDatabase } from "./client";
import { reviewHistory } from "./editorial";
import { refreshRuns, catalogObservations, categories, providers, entities, editorialEvents } from "./schema";

type Database = ReturnType<typeof getDatabase>;
type Reader = Pick<Database, "select" | "selectDistinctOn" | "insert">;
export class EditorialConflict extends Error {}

export async function catalogDesk(curated: Candidate[], db: Reader = getDatabase()) {
  const rows = await db.select({ entry: entities, provider: providers, category: categories }).from(entities)
    .innerJoin(providers, eq(entities.providerId, providers.id)).innerJoin(categories, eq(entities.categoryId, categories.id));
  const origins = await db.select({ entityId: catalogObservations.entityId, facts: catalogObservations.facts })
    .from(catalogObservations).where(inArray(catalogObservations.source, ["Models.dev", "Ollama"]));
  const byEntity = new Map(origins.map(row => [row.entityId, discoveryEvidence.parse(row.facts)]));
  const discovery = new Map<string, DiscoveryEvidence>();
  const items = new Map(curated.map(item => [item.slug, item]));
  const live = new Set<string>();
  const stored = new Set<string>();
  for (const { entry, provider, category } of rows) {
    stored.add(entry.slug);
    const origin = byEntity.get(entry.id);
    if (origin) discovery.set(entry.slug, origin);
    if (entry.isPublished) live.add(entry.slug);
    const base = items.get(entry.slug);
    const source = entry.pricingUrl || entry.docsUrl || entry.website || "";
    const matched = !base || (base.providerSlug === provider.slug && entry.kind === base.kind && source === base.source);
    items.set(entry.slug, {
      name: entry.name, slug: entry.slug, details: entry.description, source, license: entry.license ?? "",
      kind: entry.kind as Draft["kind"], category: category.slug as Draft["category"],
      website: entry.website ?? source, provider: provider.name, providerSlug: provider.slug,
      hosting: provider.hostingType as Draft["hosting"], curated: !!base,
      identity: base?.identity ?? createHash("sha256").update("entity:" + entry.id).digest("hex"),
      eligible: matched && (base?.eligible ?? source.startsWith("https://")),
      status: matched ? base?.status ?? "Manual review" : "Source or provider conflict",
    });
  }
  const { latest, recent } = await reviewHistory([...items.values()].map(row => row.identity), db);
  const entries = [...items.values()].map(item => {
    const event = latest.get(item.identity);
    const action = event?.decision;
    const state: State = live.has(item.slug) ? "Published" :
      action === "Archived" || action === "Held" || action === "Approved" ? action : "Pending";
    return { ...item, state, stored: stored.has(item.slug), discovery: discovery.get(item.slug), previousId: event?.id ?? 0 };
  });
  return { entries, recent };
}
export type DeskItem = Awaited<ReturnType<typeof catalogDesk>>["entries"][number];

async function storeEntry(db: Pick<Database, "select" | "insert" | "update">, draft: Draft, publish: boolean) {
  await db.insert(categories).values({ slug: draft.category, name: sections[draft.category] }).onConflictDoNothing();
  await db.insert(providers).values({ slug: draft.providerSlug, name: draft.provider, hostingType: draft.hosting })
    .onConflictDoNothing();
  const [category] = await db.select().from(categories).where(eq(categories.slug, draft.category));
  const [provider] = await db.select().from(providers).where(eq(providers.slug, draft.providerSlug));
  if (provider.name !== draft.provider || provider.hostingType !== draft.hosting) throw new EditorialConflict();
  const values = {
    categoryId: category.id, providerId: provider.id, name: draft.name, kind: draft.kind, slug: draft.slug,
    description: draft.details, website: draft.website, docsUrl: draft.source, license: draft.license || null,
    pricingUrl: draft.kind === "tool" ? draft.source : null, isPublished: publish, updatedAt: new Date(),
  };
  const [row] = await db.insert(entities).values(values)
    .onConflictDoUpdate({ target: entities.slug, set: values }).returning({ id: entities.id });
  return row.id;
}

export async function changeCatalog(curated: Candidate[], input: unknown, actorId: string,
  db: Pick<Database, "transaction"> = getDatabase()) {
  const command = changeSchema.parse(input);
  return db.transaction(async tx => {
    // Serialize editorial writes, including first publication when no entity row exists.
    await tx.execute(sql`lock table editorial_events in share row exclusive mode`);
    await tx.execute(sql`lock table entities in share row exclusive mode`);
    const { entries } = await catalogDesk(curated, tx);
    const { action, draft } = command;
    if (action === "Created" && draft) {
      if (entries.some(row => row.slug === draft.slug || row.name.toLowerCase() === draft.name.toLowerCase())) {
        throw new EditorialConflict();
      }
      const evidence = command.evidence;
      if (evidence && entries.some(entry => entry.discovery?.route === evidence.route ||
        entry.website === "https://" + evidence.route ||
        (entry.website.startsWith("https://openrouter.ai/") &&
          evidence.route === "models.dev/openrouter/" + entry.website.slice("https://openrouter.ai/".length)))) {
        throw new EditorialConflict();
      }
      const id = await storeEntry(tx, draft, false);
      if (evidence) {
        await tx.insert(catalogObservations).values({
          entityId: id, route: evidence.route, date: new Date(evidence.asOf.slice(0, 10)),
          facts: evidence, source: evidence.source, sourceUrl: evidence.sourceUrl,
          asOf: new Date(evidence.asOf), ingestedAt: new Date(evidence.ingestedAt),
        });
      }
      const identity = createHash("sha256").update("entity:" + id).digest("hex");
      await tx.insert(editorialEvents).values({ actorId, identity, previousId: 0, name: draft.name, decision: action });
      return;
    }
    for (const { identity, previousId } of command.selections) {
      const item = entries.find(row => row.identity === identity);
      if (!item || previousId !== item.previousId || !allowed(item.state, action, item.eligible)) throw new EditorialConflict();
      if (action === "Edited" && draft) {
        if (item.slug !== draft.slug || item.kind !== draft.kind ||
          (item.curated && (item.source !== draft.source || item.website !== draft.website ||
            item.providerSlug !== draft.providerSlug || item.provider !== draft.provider ||
            item.hosting !== draft.hosting || item.license !== draft.license))) throw new EditorialConflict();
        await storeEntry(tx, draft, false);
      }
      if (action === "Published") {
        const valid = draftSchema.safeParse(item);
        if (!valid.success) throw new EditorialConflict();
        await storeEntry(tx, valid.data, true);
      }
      if (action === "Unpublished") {
        await tx.update(entities).set({ isPublished: false, updatedAt: new Date() }).where(eq(entities.slug, item.slug));
      }
      await tx.insert(editorialEvents).values({ identity, actorId, previousId, name: draft?.name ?? item.name, decision: action });
    }
  });
}

// Rebuild the preview under the same locks as ordinary editorial decisions.
export async function assistantPlan(entries: DeskItem[], db: Pick<Database, "select"> = getDatabase()) {
  const [run] = await db.select({ id: refreshRuns.id, startedAt: refreshRuns.startedAt,
    status: refreshRuns.status, summary: refreshRuns.summary })
    .from(refreshRuns).orderBy(desc(refreshRuns.startedAt)).limit(1);
  const names = entries.filter(item => item.curated && item.state === "Pending").map(item => item.name);
  const touched = names.length ? await db.select({ name: editorialEvents.name }).from(editorialEvents)
    .where(inArray(editorialEvents.name, names)).groupBy(editorialEvents.name) : [];
  return reviewPlan(entries, new Set(touched.map(row => row.name)), run);
}

export async function approveWithAssistant(curated: Candidate[], input: unknown, actorId: string,
  db: Pick<Database, "transaction"> = getDatabase()) {
  const request = botRequest.parse(input);
  return db.transaction(async tx => {
    await tx.execute(sql`lock table editorial_events in share row exclusive mode`);
    await tx.execute(sql`lock table entities in share row exclusive mode`);
    await tx.execute(sql`lock table refresh_runs in share mode`);
    const { entries } = await catalogDesk(curated, tx);
    const plan = await assistantPlan(entries, tx);
    const batch = plan.rows.filter(row => !row.reason && (request.scope === "all" || request.scope === row.kind)).slice(0, 20);
    if (request.run !== plan.run || batch.length !== request.identities.length ||
        batch.some((row, i) => row.identity !== request.identities[i])) throw new EditorialConflict();
    await tx.insert(editorialEvents).values(batch.map(row => ({
      identity: row.identity, previousId: 0, name: row.name, actorId, decision: "Approved" as const,
    })));
    return batch.length;
  });
}
