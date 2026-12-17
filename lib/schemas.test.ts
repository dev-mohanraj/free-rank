import { describe, it, expect } from "vitest";
import {
  entitySchema,
  categorySchema,
  providerSchema,
  offerSchema,
} from "./schemas";

// Valid UUIDs for testing
const VALID_UUID = "1c66e4a6-002c-4a9e-a87d-071f5458cdd3";
const VALID_CATEGORY_UUID = "e7ad6b2d-6fc4-42f4-996e-0e686bd78294";
const VALID_PROVIDER_UUID = "85114317-5346-466b-a6f8-bf796cb91f19";
const VALID_OFFER_UUID = "a31032f7-ad0b-4b07-a484-0c959cac10d1";

describe("Zod Schemas", () => {
  describe("entitySchema", () => {
    it("validates a complete entity", () => {
      const entity = {
        id: VALID_UUID,
        slug: "test-model",
        name: "Test Model",
        kind: "model",
        categoryId: VALID_CATEGORY_UUID,
        providerId: VALID_PROVIDER_UUID,
        description: "A test model description",
        shortDescription: "Short desc",
        website: "https://example.com",
        docsUrl: "https://docs.example.com",
        repoUrl: "https://github.com/test/model",
        license: "MIT",
        isPublished: true,
        freeScore: 85,
        starRating: 4.5,
        downloads: 100000,
        globalUsage: 50000,
        contextWindow: 131072,
        pricingUrl: "https://example.com/pricing",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = entitySchema.safeParse(entity);
      expect(result.success).toBe(true);
    });

    it("rejects freeScore > 100", () => {
      const entity = {
        id: VALID_UUID,
        slug: "test-model",
        name: "Test Model",
        kind: "model",
        categoryId: VALID_CATEGORY_UUID,
        providerId: VALID_PROVIDER_UUID,
        description: "A test model description",
        isPublished: true,
        freeScore: 101,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = entitySchema.safeParse(entity);
      expect(result.success).toBe(false);
    });

    it("rejects freeScore < 0", () => {
      const entity = {
        id: VALID_UUID,
        slug: "test-model",
        name: "Test Model",
        kind: "model",
        categoryId: VALID_CATEGORY_UUID,
        providerId: VALID_PROVIDER_UUID,
        description: "A test model description",
        isPublished: true,
        freeScore: -1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = entitySchema.safeParse(entity);
      expect(result.success).toBe(false);
    });

    it("defaults freeScore to 0", () => {
      const entity = {
        id: VALID_UUID,
        slug: "test-model",
        name: "Test Model",
        kind: "model",
        categoryId: VALID_CATEGORY_UUID,
        providerId: VALID_PROVIDER_UUID,
        description: "A test model description",
        shortDescription: "Short desc",
        website: "https://example.com",
        docsUrl: "https://docs.example.com",
        repoUrl: "https://github.com/test/model",
        license: "MIT",
        isPublished: true,
        starRating: 4.5,
        downloads: 100000,
        globalUsage: 50000,
        contextWindow: 131072,
        pricingUrl: "https://example.com/pricing",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = entitySchema.safeParse(entity);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.freeScore).toBe(0);
      }
    });
  });

  describe("categorySchema", () => {
    it("validates a category", () => {
      const category = {
        id: VALID_CATEGORY_UUID,
        slug: "developer",
        name: "Developer Tools",
        description: "Code generation tools",
        icon: "code",
        order: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = categorySchema.safeParse(category);
      expect(result.success).toBe(true);
    });
  });

  describe("providerSchema", () => {
    it("validates a provider with hostingType enum", () => {
      const provider = {
        id: VALID_PROVIDER_UUID,
        slug: "openrouter",
        name: "OpenRouter",
        website: "https://openrouter.ai",
        logo: "https://openrouter.ai/favicon.ico",
        hostingType: "cloud-only",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = providerSchema.safeParse(provider);
      expect(result.success).toBe(true);
    });

    it("rejects invalid hostingType", () => {
      const provider = {
        id: VALID_PROVIDER_UUID,
        slug: "openrouter",
        name: "OpenRouter",
        hostingType: "invalid-type",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = providerSchema.safeParse(provider);
      expect(result.success).toBe(false);
    });
  });

  describe("offerSchema", () => {
    it("validates an offer with type enum", () => {
      const offer = {
        id: VALID_OFFER_UUID,
        slug: "openrouter",
        label: "OpenRouter",
        url: "https://openrouter.ai",
        type: "affiliate",
        isActive: true,
        allowedHosts: ["openrouter.ai"],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = offerSchema.safeParse(offer);
      expect(result.success).toBe(true);
    });

    it("rejects invalid URL", () => {
      const offer = {
        id: VALID_OFFER_UUID,
        slug: "openrouter",
        label: "OpenRouter",
        url: "not-a-url",
        type: "affiliate",
        isActive: true,
        allowedHosts: ["openrouter.ai"],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = offerSchema.safeParse(offer);
      expect(result.success).toBe(false);
    });
  });
});
