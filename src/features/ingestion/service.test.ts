import { describe, expect, it, vi } from "vitest";
import { pricingSchema } from "./schema";
import { previewIngestion, priceStatus } from "./service";

const mapping = { coder: "demo/coder", "coder-small": "demo/coder" };
const model = {
  id: "demo/coder:free", name: "Coder", hugging_face_id: "Demo/Coder",
  architecture: { modality: "text->text" }, context_length: 128,
  pricing: { prompt: "0", completion: "0" },
};
const hub = {
  id: "Demo/Coder", downloads: 0, likes: 4, tags: ["license:mit", "text"],
  private: false, lastModified: "2026-01-01T00:00:00Z",
};
const repo = {
  full_name: "Demo/Coder", private: false, stargazers_count: 10,
  license: { spdx_id: "NOASSERTION" }, pushed_at: null,
};

function mockIO(inputs: { router?: unknown; models?: unknown; github?: unknown } = {}) {
  return {
    request: vi.fn(async (url: RequestInfo | URL) => {
      switch (new URL(String(url)).hostname) {
        case "openrouter.ai": return Response.json(inputs.router ?? { data: [model] });
        case "huggingface.co": return Response.json(inputs.models ?? [hub]);
        case "api.github.com": return Response.json(inputs.github ?? repo);
        default: throw new Error("Unexpected destination");
      }
    }),
    sleep: vi.fn<(ms: number) => Promise<void>>().mockResolvedValue(undefined),
  };
}

describe("read-only ingestion", () => {
  it("checks every price component including requests and overrides", () => {
    const base = { prompt: "0.00", completion: "0" };
    expect(priceStatus(base)).toBe("zero-listed-prices");
    expect(priceStatus({ ...base, request: "0.1" })).toBe("charge-listed");
    expect(priceStatus({ ...base, image: "1e-6" })).toBe("charge-listed");
    expect(priceStatus({ ...base, prompt: "-1" })).toBe("unknown");
    expect(priceStatus(pricingSchema.parse({ ...base, overrides: [{ prompt: "1" }] }))).toBe("conditional");
  });

  it("keeps evidence and distinguishes an exact Hub match from a similar name", async () => {
    const io = mockIO({ router: { data: [model, { ...model, id: "other/coder", hugging_face_id: "Other/Coder" }] } });
    const result = await previewIngestion(mapping, io);
    expect(result.openRouter.map(row => row.match)).toEqual(["exact", "outside-sample"]);
    expect(result.summary.linkedHubModels).toBe(1);
    expect(result.huggingFace[0]).toMatchObject({ downloads: 0, licenseTags: ["license:mit"] });
    expect(result.github[0]).toMatchObject({ match: "exact", stars: 10, repositoryLicense: null, slugs: Object.keys(mapping) });
    expect(io.request).toHaveBeenCalledTimes(3);
    for (const row of [...result.openRouter, ...result.huggingFace, ...result.github]) {
      expect(row.sourceUrl).toMatch(/^https:\/\//);
      expect(Date.parse(row.ingestedAt)).toBeGreaterThanOrEqual(Date.parse(row.asOf));
    }
  });

  it("keeps router aliases separate and excludes listings with request fees from review", async () => {
    const data = [
      { ...model, id: "openrouter/free" },
      { ...model, id: "~demo/latest" },
      { ...model, id: "demo/paid", pricing: { ...model.pricing, request: "0.08" } },
    ];
    const { review } = await previewIngestion(mapping, mockIO({ router: { data } }));
    expect(review.map(row => row.id)).toEqual(["openrouter/free", "~demo/latest"]);
    expect(review.every(row => row.identity === "router-or-alias")).toBe(true);
  });

  it("withholds all repository signals after a redirect to another project", async () => {
    const result = await previewIngestion(mapping, mockIO({ github: { ...repo, full_name: "demo/successor" } }));
    expect(result.github[0]).toMatchObject({ match: "review-redirect", stars: null, repositoryLicense: null, pushedAt: null });
    expect(result.summary.reviewRedirects).toBe(1);
  });

  it.each([
    { router: { data: [model, { ...model, id: "bad", pricing: { prompt: "0" } }] } },
    { router: { data: [model, model] } },
    { models: [hub, { ...hub, id: "bad", downloads: -1 }] },
    { models: [{ ...hub, private: true }] },
    { github: { ...repo, stargazers_count: 0.5 } },
  ])("rejects the entire batch on invalid provider data", async inputs => {
    await expect(previewIngestion(mapping, mockIO(inputs))).rejects.toThrow();
  });

  it("retries temporary failures with backoff and honors retry-after", async () => {
    const io = mockIO();
    io.request.mockResolvedValueOnce(new Response(null, { status: 429, headers: { "Retry-After": "2" } }));
    await previewIngestion(mapping, io);
    expect(io.sleep).toHaveBeenCalledWith(2000);
    const unavailable = mockIO();
    unavailable.request.mockImplementation(async url => String(url).includes("openrouter.ai")
      ? new Response(null, { status: 503 }) : Response.json([hub]));
    await expect(previewIngestion(mapping, unavailable)).rejects.toThrow("HTTP 503");
    expect(unavailable.sleep.mock.calls).toEqual([[500], [1000], [2000]]);
  });

  it("does not retry permanent failures", async () => {
    const io = mockIO();
    io.request.mockResolvedValueOnce(new Response(null, { status: 403 }));
    await expect(previewIngestion(mapping, io)).rejects.toThrow("HTTP 403");
    expect(io.sleep).not.toHaveBeenCalled();
  });
});
