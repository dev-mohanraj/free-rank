import { z } from "zod";
import { read } from "./service";

const modelsUrl = "https://models.dev/api.json";
const libraryUrl = "https://ollama.com/library";
const label = z.string().trim().min(1);
const directory = z.record(label, z.object({
  id: label, name: label,
  models: z.record(label, z.object({
    id: label, name: label,
    cost: z.object({
      input: z.number().finite().optional(),
      output: z.number().finite().optional(),
    }).passthrough().optional(),
  })),
}));
const slug = z.string().regex(/^[a-z0-9][a-z0-9._-]*$/i);
const observation = z.object({
  asOf: z.string().datetime(), ingestedAt: z.string().datetime(),
});

export const discoverySchema = z.object({
  providers: observation.extend({
    source: z.literal("Models.dev"), sourceUrl: z.literal(modelsUrl),
    routes: z.array(z.object({ provider: label, providerId: label, id: label, name: label })),
  }),
  library: observation.extend({
    source: z.literal("Ollama"), sourceUrl: z.literal(libraryUrl),
    families: z.array(slug).nonempty(),
  }),
});

export async function discover(fetchSource = read) {
  const [models, library] = await Promise.all([
    fetchSource("Models.dev", modelsUrl),
    fetchSource("Ollama", libraryUrl, undefined, "html"),
  ]);
  const providers = Object.entries(directory.parse(models.payload));
  if (!providers.length) throw new Error("Empty Models.dev directory");
  const routes = providers.flatMap(([providerId, provider]) => {
    if (provider.id !== providerId) throw new Error("Provider identity mismatch");
    return Object.entries(provider.models).flatMap(([id, model]) => {
      if (id !== model.id) throw new Error("Model identity mismatch");
      const cost = model.cost;
      // Unknown, conditional and nonzero prices all require a separate review.
      if (cost?.input !== 0 || cost.output !== 0 || Object.values(cost).some(value => value !== 0)) return [];
      return [{ provider: provider.name, providerId, id, name: model.name }];
    });
  });
  routes.sort((a, b) => a.providerId.localeCompare(b.providerId) || a.id.localeCompare(b.id));
  const html = z.string().parse(library.payload);
  const links = html.matchAll(/<a\s[^>]*?\bhref=["']\/library\/([^"']+)["']/gi);
  const families = [...new Set(Array.from(links, match => match[1]))].sort();
  return discoverySchema.parse({
    providers: { ...models.evidence, routes },
    library: { ...library.evidence, families },
  });
}
