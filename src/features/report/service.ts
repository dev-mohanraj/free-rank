import { getCategoryCounts } from "@/lib/catalog";
import type { Category, Entity, Provider } from "@/lib/schemas";

export function summarizeCatalog(entries: Entity[], categories: Category[], providers: Provider[]) {
  const published = entries.filter(row => row.isPublished);
  const counts = getCategoryCounts(published, categories);
  const unique = [...new Map(published.map(row => [row.id, row])).values()];
  const access = new Map(providers.map(row => [row.id, row.hostingType]));
  const hosting = { "cloud-only": 0, downloadable: 0, inbuilt: 0, unknown: 0 };
  const kinds = { model: 0, tool: 0 };
  for (const row of unique) {
    kinds[row.kind]++;
    hosting[access.get(row.providerId) ?? "unknown"]++;
  }
  return {
    total: unique.length, hosting, kinds,
    categories: categories.map(({ id, name, slug }) => ({ name, slug, count: counts.get(id) ?? 0 }))
      .filter(row => row.count > 0).sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug)),
  };
}
