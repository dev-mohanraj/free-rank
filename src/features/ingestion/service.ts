import { githubSchema, huggingFaceSchema, openRouterSchema, repoMapSchema, type Pricing } from "./schema";

const routerUrl = "https://openrouter.ai/api/v1/models";
const hubUrl = "https://huggingface.co/api/models?sort=downloads&direction=-1&limit=100&expand[]=likes&expand[]=downloads&expand[]=tags&expand[]=lastModified&expand[]=private";

type Transport = {
  request: typeof fetch;
  sleep: (ms: number) => Promise<void>;
};

const transport: Transport = {
  request: (...args) => fetch(...args),
  sleep: ms => new Promise(resolve => setTimeout(resolve, ms)),
};

export async function read(source: string, url: string, io: Transport = transport, format: "json" | "html" = "json") {
  for (let attempt = 0; attempt <= 3; attempt++) {
    let response: Response | undefined;
    try {
      response = await io.request(url, {
        signal: AbortSignal.timeout(15_000),
        headers: { Accept: format === "html" ? "text/html" : "application/json", "User-Agent": "FreeRank-preview" },
      });
    } catch {
      if (attempt === 3) throw new Error(`${source} connection failed`);
    }
    if (response?.ok) {
      const asOf = new Date().toISOString();
      const payload: unknown = format === "html" ? await response.text() : await response.json();
      return { payload, evidence: { source, sourceUrl: url, asOf, ingestedAt: new Date().toISOString() } };
    }
    if (response) {
      await response.body?.cancel();
      if (attempt === 3 || (response.status < 500 && response.status !== 429)) {
        throw new Error(`${source} returned HTTP ${response.status} for ${url}`);
      }
    }
    const delay = Number(response?.headers.get("retry-after")) * 1000;
    if (delay > 30_000) throw new Error(`${source} rate limited. Retry later.`);
    await io.sleep(Math.max(500 * 2 ** attempt, delay || 0));
  }
  throw new Error(`${source} unavailable`);
}

// Never infer a free allowance from zero token prices alone.
export function priceStatus(pricing: Pricing) {
  const { overrides, ...base } = pricing;
  if (overrides?.length) return "conditional";
  const amounts = Object.values(base);
  if (amounts.some(value => Number(value) < 0)) return "unknown";
  if (amounts.some(value => !/^-?0+(?:\.0+)?(?:[eE][+-]?\d+)?$/.test(value))) return "charge-listed";
  return "zero-listed-prices";
}

function normalizeListings(router: Awaited<ReturnType<typeof read>>, hubIds?: Set<string>) {
  const { data } = openRouterSchema.parse(router.payload);
  return data.map(row => {
    const hubId = row.hugging_face_id || null;
    return {
      ...router.evidence, id: row.id, name: row.name,
      contextWindow: row.context_length, modality: row.architecture.modality,
      pricing: row.pricing, priceStatus: priceStatus(row.pricing),
      hubId, match: !hubId ? "unlinked" : !hubIds ? "pending" : hubIds.has(hubId) ? "exact" : "outside-sample",
    };
  });
}

export async function readListings() {
  return normalizeListings(await read("OpenRouter", routerUrl));
}

export async function previewIngestion(input: unknown, io: Transport = transport) {
  const mappings = repoMapSchema.parse(input);
  const [router, hub] = await Promise.all([
    read("OpenRouter", routerUrl, io), read("Hugging Face", hubUrl, io),
  ]);
  const models = huggingFaceSchema.parse(hub.payload);
  const openRouter = normalizeListings(router, new Set(models.map(model => model.id)));
  const linked = new Set(openRouter.filter(row => row.match === "exact").map(row => row.hubId));
  const huggingFace = models.map(model => ({
    ...hub.evidence, id: model.id, downloads: model.downloads, likes: model.likes,
    licenseTags: model.tags.filter(tag => tag.startsWith("license:")),
    lastModified: model.lastModified, linked: linked.has(model.id),
  }));

  const github = await readRepositories(mappings, io);
  const review = openRouter.filter(row => row.priceStatus === "zero-listed-prices").map(row => ({
    id: row.id, modality: row.modality, hubId: row.hubId,
    identity: row.id === "openrouter/free" || row.id.startsWith("~") ? "router-or-alias" : "needs-review",
    sourceUrl: row.sourceUrl, asOf: row.asOf,
  }));
  return {
    preview: true, generatedAt: new Date().toISOString(),
    summary: {
      openRouterModels: openRouter.length,
      zeroListedPrices: review.length,
      hubModels: huggingFace.length, linkedHubModels: linked.size,
      githubRepositories: github.length,
      reviewRedirects: github.filter(row => row.match === "review-redirect").length,
    },
    review, openRouter, huggingFace, github,
  };
}

export async function readRepositories(input: unknown, io: Transport = transport) {
  const mappings = repoMapSchema.parse(input);
  const github = [];
  for (const repo of new Set(Object.values(mappings))) {
    const result = await read("GitHub", "https://api.github.com/repos/" + repo, io);
    const row = githubSchema.parse(result.payload);
    const slugs = Object.keys(mappings).filter(slug => mappings[slug] === repo);
    const matched = row.full_name.toLowerCase() === repo.toLowerCase();
    const spdx = row.license?.spdx_id;
    github.push({
      ...result.evidence, requested: repo, resolved: row.full_name, slugs,
      match: matched ? "exact" : "review-redirect",
      stars: matched ? row.stargazers_count : null, pushedAt: matched ? row.pushed_at : null,
      repositoryLicense: matched && spdx && spdx !== "NOASSERTION" ? spdx : null,
    });
  }

  return github;
}
