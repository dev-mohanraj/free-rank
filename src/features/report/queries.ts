import { unstable_cache } from "next/cache";
import { cacheTags } from "@/lib/cache-tags";
import { isMockMode } from "@/lib/env";
import { getRepository } from "@/lib/repo/factory";
import { summarizeCatalog } from "./service";

async function readReport(scenario?: string) {
  const repo = getRepository(scenario);
  return summarizeCatalog(...await Promise.all([
    repo.getPublishedEntities(), repo.getCategories(), repo.getProviders(),
  ]));
}

const cachedReport = unstable_cache(() => readReport(), ["catalog-report-v1"], {
  tags: [cacheTags.entities, cacheTags.providers, cacheTags.categories], revalidate: 3600,
});

export function getReport(scenario?: string) {
  return isMockMode ? readReport(scenario) : cachedReport();
}
