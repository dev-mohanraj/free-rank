import type { Repository } from "./index";
import { mockRepository } from "./mock";
import { dbRepository } from "./db";
import { isMockMode } from "@/lib/env";

// Scope scenario overrides to this request, including concurrent navigations.
export function getRepository(scenario?: string): Repository {
  if (!isMockMode) return dbRepository;
  if (scenario === "empty") {
    return {
      ...mockRepository,
      getCategories: async () => [],
      getPublishedEntities: async () => [],
      getEntities: async () => [],
      getEntitiesByCategory: async () => [],
      getEntityBySlug: async () => null,
      getComparisonPages: async () => [],
      getCatalogDaily: async () => [],
    };
  }
  if (scenario !== "slow" && scenario !== "error") return mockRepository;
  return new Proxy(mockRepository, {
    get(target, key) {
      const method = Reflect.get(target, key);
      if (typeof method !== "function" || key === "recordClick") return method;
      return async (...args: unknown[]) => {
        if (scenario === "error") throw new Error("Simulated catalog error");
        await new Promise(resolve => setTimeout(resolve, 2000));
        return Reflect.apply(method, target, args);
      };
    },
  });
}
