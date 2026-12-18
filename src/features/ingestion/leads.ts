import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import type { z } from "zod";
import { discoveryEvidence } from "@/lib/publication";
import { discoverySchema } from "./discovery";

export async function savedDiscovery(shared = false) {
  try {
    if (shared && process.env.DATA_MODE === "db") {
      const { latestFeed } = await import("@/db/refresh");
      const snapshot = await latestFeed("discovery");
      if (snapshot != null) return discoverySchema.parse(snapshot);
    }
    const content = await readFile(".local/ingestion/discovery.json", "utf8");
    return discoverySchema.parse(JSON.parse(content));
  } catch (error) {
    return error instanceof Error && "code" in error && error.code === "ENOENT" ? "missing" : "invalid";
  }
}

function slug(value: string, limit: number) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, limit).replace(/^-|-$/g, "");
}

export function leads({ providers, library }: z.infer<typeof discoverySchema>) {
  const routes = providers.routes.map(row => ({
    feed: providers, provider: row.provider, providerId: row.providerId, name: row.name,
    key: row.providerId + "/" + row.id, route: "models.dev/" + row.providerId + "/" + row.id,
    website: row.providerId === "openrouter" ? "https://openrouter.ai/" + row.id : "",
  }));
  const families = library.families.map(name => ({
    feed: library, provider: "Ollama", providerId: "ollama", name,
    key: "ollama.com/library/" + name, route: "ollama.com/library/" + name,
    website: "https://ollama.com/library/" + name,
  }));
  return [...routes, ...families].map(({ feed, provider, providerId, name, key, route, website }) => {
    const { source, sourceUrl, asOf, ingestedAt } = feed;
    const evidence = discoveryEvidence.parse({ source, sourceUrl, asOf, ingestedAt, provider, name, route });
    return {
      id: createHash("sha256").update(JSON.stringify(evidence)).digest("hex"),
      key, source, evidence, name, provider, website, slug: slug(name, 128), providerSlug: slug(providerId, 64),
      detail: source === "Ollama" ? key : provider + " · " + key,
    };
  });
}
export type Lead = ReturnType<typeof leads>[number];

export async function findLead(id: string) {
  if (!/^[a-f0-9]{64}$/.test(id)) return;
  const snapshot = await savedDiscovery(true);
  if (typeof snapshot === "string") return;
  return leads(snapshot).find(row => row.id === id);
}
