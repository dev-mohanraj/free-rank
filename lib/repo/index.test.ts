import { describe, it, expect, beforeEach } from "vitest";
import { mockRepository } from "./mock";
import { entities, categories, providers } from "@/data/seed";

describe("Mock Repository", () => {
  beforeEach(() => {
    // Reset any state if needed
  });

  describe("getCategories", () => {
    it("returns all categories", async () => {
      const result = await mockRepository.getCategories();
      expect(result).toHaveLength(categories.length);
      expect(result[0]).toHaveProperty("slug");
      expect(result[0]).toHaveProperty("name");
    });
  });

  describe("getProviders", () => {
    it("returns all providers", async () => {
      const result = await mockRepository.getProviders();
      expect(result).toHaveLength(providers.length);
      expect(result[0]).toHaveProperty("slug");
      expect(result[0]).toHaveProperty("hostingType");
    });
  });

  describe("getEntities", () => {
    it("returns all entities sorted by freeScore desc", async () => {
      const result = await mockRepository.getEntities();
      expect(result.length).toBeGreaterThan(0);
      for (let i = 1; i < result.length; i++) {
        expect(result[i - 1].freeScore).toBeGreaterThanOrEqual(result[i].freeScore);
      }
    });

    it("filters by category", async () => {
      const devCategory = categories.find((c) => c.slug === "developer");
      if (!devCategory) return;
      const result = await mockRepository.getEntities({ category: devCategory.id });
      result.forEach((e) => expect(e.categoryId).toBe(devCategory.id));
    });

    it("filters by minFreeScore", async () => {
      const result = await mockRepository.getEntities({ minFreeScore: 90 });
      result.forEach((e) => expect(e.freeScore).toBeGreaterThanOrEqual(90));
    });

    it("filters by publishedOnly", async () => {
      const result = await mockRepository.getEntities({ publishedOnly: true });
      result.forEach((e) => expect(e.isPublished).toBe(true));
    });

    it("filters by hostingType", async () => {
      const result = await mockRepository.getEntities({ hostingType: "downloadable" });
      for (const entity of result) {
        const provider = providers.find((p) => p.id === entity.providerId);
        expect(provider?.hostingType).toBe("downloadable");
      }
    });
  });

  describe("getEntityBySlug", () => {
    it("returns entity for valid slug", async () => {
      const entity = await mockRepository.getEntityBySlug("qwen2.5-coder-32b");
      expect(entity).not.toBeNull();
      expect(entity?.slug).toBe("qwen2.5-coder-32b");
    });

    it("returns null for invalid slug", async () => {
      const entity = await mockRepository.getEntityBySlug("non-existent");
      expect(entity).toBeNull();
    });
  });

  describe("getPublishedEntities", () => {
    it("returns only published entities", async () => {
      const result = await mockRepository.getPublishedEntities();
      result.forEach((e) => expect(e.isPublished).toBe(true));
    });
  });

  describe("searchEntities", () => {
    it("finds entities by name", async () => {
      const result = await mockRepository.searchEntities("qwen");
      expect(result.length).toBeGreaterThan(0);
      result.forEach((e) => expect(e.name.toLowerCase()).toContain("qwen"));
    });

    it("finds entities by description", async () => {
      const result = await mockRepository.searchEntities("code");
      expect(result.length).toBeGreaterThan(0);
    });

    it("returns empty for no matches", async () => {
      const result = await mockRepository.searchEntities("xyzabc123");
      expect(result).toHaveLength(0);
    });
  });

  describe("getLeaderboard", () => {
    it("returns top entities by freeScore", async () => {
      const result = await mockRepository.getLeaderboard(undefined, 5);
      expect(result).toHaveLength(5);
      for (let i = 1; i < result.length; i++) {
        expect(result[i - 1].freeScore).toBeGreaterThanOrEqual(result[i].freeScore);
      }
    });

    it("filters by category", async () => {
      const result = await mockRepository.getLeaderboard("developer", 10);
      const devCategory = categories.find((c) => c.slug === "developer");
      if (!devCategory) return;
      result.forEach((e) => expect(e.categoryId).toBe(devCategory.id));
    });
  });

  describe("getMetricsDaily", () => {
    it("returns metrics for entity", async () => {
      const entityId = entities[0].id;
      const result = await mockRepository.getMetricsDaily(entityId, 30);
      expect(result.length).toBeGreaterThan(0);
      result.forEach((m) => expect(m.entityId).toBe(entityId));
    });
  });

  describe("getLatestMetrics", () => {
    it("returns latest metrics for entity", async () => {
      const entityId = entities[0].id;
      const result = await mockRepository.getLatestMetrics(entityId);
      expect(result).not.toBeNull();
      expect(result?.entityId).toBe(entityId);
    });
  });

  describe("getBenchmarks", () => {
    it("returns benchmarks for entity", async () => {
      const entityId = entities[0].id;
      const result = await mockRepository.getBenchmarks(entityId);
      expect(result.length).toBeGreaterThanOrEqual(0);
      result.forEach((b) => expect(b.entityId).toBe(entityId));
    });
  });

  describe("getPaidTiers", () => {
    it("returns active paid tiers for entity", async () => {
      // Gen-3 Alpha has paid tiers - find it by slug
      const entities = await mockRepository.getEntities();
      const gen3 = entities.find((e) => e.slug === "gen-3-alpha");
      if (!gen3) throw new Error("gen-3-alpha not found");
      const result = await mockRepository.getPaidTiers(gen3.id);
      expect(result.length).toBeGreaterThan(0);
      result.forEach((p) => expect(p.isActive).toBe(true));
    });
  });

  describe("getComparisonPages", () => {
    it("returns published comparison pages", async () => {
      const result = await mockRepository.getComparisonPages();
      expect(result.length).toBeGreaterThan(0);
      result.forEach((c) => expect(c.status).toBe("published"));
    });
  });

  describe("getOffers", () => {
    it("returns active offers", async () => {
      const result = await mockRepository.getOffers();
      expect(result.length).toBeGreaterThan(0);
      result.forEach((o) => expect(o.isActive).toBe(true));
    });
  });

  describe("recordClick", () => {
    it("records click without error", async () => {
      const offers = await mockRepository.getOffers();
      const openrouterOffer = offers.find((o) => o.slug === "openrouter");
      if (!openrouterOffer) throw new Error("openrouter offer not found");
      await expect(
        mockRepository.recordClick({
          offerId: openrouterOffer.id,
          country: "US",
        })
      ).resolves.not.toThrow();
    });
  });
});

describe("request-scoped mock scenarios", () => {
  it("keeps empty and failed requests isolated from the normal catalog", async () => {
    const { getRepository } = await import("./factory");
    await expect(getRepository("empty").getPublishedEntities()).resolves.toEqual([]);
    await expect(getRepository("error").getCategories()).rejects.toThrow("Simulated catalog error");
    expect((await getRepository().getCategories()).length).toBeGreaterThan(0);
  });
});
