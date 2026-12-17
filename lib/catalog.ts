import { getPaidMatches } from "./subscriptions";
import type { Category, Entity, Provider } from "./schemas";

export type CatalogParams = Record<string, string | string[] | undefined>;

function memberships(entity: Entity) {
  return [entity.categoryId, ...(entity.additionalCategoryIds ?? [])];
}

export function getCategoryCounts(entities: Entity[], categories: Category[]) {
  const members = new Map(categories.map(({ id }) => [id, new Set<string>()]));
  for (const entity of entities) {
    const ids = memberships(entity);
    if (new Set(ids).size !== ids.length) throw new Error("Duplicate category membership");
    for (const id of ids) {
      const group = members.get(id);
      if (!group) throw new Error("Unknown category membership");
      if (entity.isPublished) group.add(entity.id);
    }
  }
  return new Map(categories.map(({ id }) => [id, members.get(id)?.size ?? 0]));
}

export function filterCatalog(
  entities: Entity[], categories: Category[], providers: Provider[],
  params: CatalogParams, category?: Category,
) {
  const read = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const selected = read("category");
  const slug = category?.slug ?? categories.find(c => c.id === selected)?.slug
    ?? (selected === "all" ? "" : selected);
  const q = read("q");
  const kind = read("kind");
  const hosting = read("hosting");
  const provider = read("provider");
  const sort = read("sort") === "desc" ? "desc" : "asc";
  const byId = new Map(providers.map(p => [p.id, p]));
  const terms = q.toLowerCase().split(/\s+/);
  const paidMatches = new Set(q ? getPaidMatches(q) : []);
  const rows = entities.flatMap(entity => {
    if (!entity.isPublished || (kind && entity.kind !== kind)) return [];
    const source = byId.get(entity.providerId);
    if (provider && provider !== source?.slug) return [];
    if (hosting && hosting !== source?.hostingType) return [];
    const groups = categories.filter(c => memberships(entity).includes(c.id));
    if (slug && !groups.some(c => c.slug === slug)) return [];
    const fields = [entity.name, entity.slug, entity.description, entity.shortDescription,
      source?.name, entity.kind, ...groups.flatMap(c => [
        c.name, c.slug, c.description, c.slug === "developer" ? "coding" : "",
      ])].join(" ").toLowerCase();
    return paidMatches.has(entity.slug) || terms.every(term => fields.includes(term)) ? [{ entity, source }] : [];
  });
  rows.sort((a,b) => a.entity.name.localeCompare(b.entity.name, "en") * (sort === "desc" ? -1 : 1));
  return { rows, filters: { q, kind, hosting, provider, category: slug, sort } };
}
