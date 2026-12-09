import type { Repository } from "./index";
import { mockRepository } from "./mock";
import { dbRepository } from "./db";
import { isMockMode } from "@/lib/env";

let cachedRepository: Repository | null = null;

export function getRepository(): Repository {
  if (cachedRepository) return cachedRepository;

  if (isMockMode) {
    cachedRepository = mockRepository;
  } else {
    cachedRepository = dbRepository;
  }

  return cachedRepository;
}

export function resetRepository() {
  cachedRepository = null;
}