import { categorySchema } from "@/lib/schemas";
import { providerSchema } from "@/lib/schemas";
import { entitySchema } from "@/lib/schemas";
import { metricsDailySchema } from "@/lib/schemas";
import { benchmarkSchema } from "@/lib/schemas";
import { paidTierSchema } from "@/lib/schemas";
import { comparisonPageSchema } from "@/lib/schemas";
import { offerSchema } from "@/lib/schemas";
import { catalogDailySchema } from "@/lib/schemas";

import categoriesRaw from "./categories.json";
import providersRaw from "./providers.json";
import entitiesRaw from "./entities.json";
import metricsDailyRaw from "./metrics-daily.json";
import benchmarksRaw from "./benchmarks.json";
import paidTiersRaw from "./paid-tiers.json";
import comparisonPagesRaw from "./comparison-pages.json";
import offersRaw from "./offers.json";
import catalogDailyRaw from "./catalog-daily.json";

export const categories = categoriesRaw.map((item) => categorySchema.parse(item));
export const providers = providersRaw.map((item) => providerSchema.parse(item));
export const entities = entitiesRaw.map((item) => entitySchema.parse(item));
export const metricsDaily = metricsDailyRaw.map((item) => metricsDailySchema.parse(item));
export const benchmarks = benchmarksRaw.map((item) => benchmarkSchema.parse(item));
export const paidTiers = paidTiersRaw.map((item) => paidTierSchema.parse(item));
export const comparisonPages = comparisonPagesRaw.map((item) => comparisonPageSchema.parse(item));
export const offers = offersRaw.map((item) => offerSchema.parse(item));
export const catalogDaily = catalogDailyRaw.map((item) => catalogDailySchema.parse(item));

export type { Category } from "@/lib/schemas";
export type { Provider } from "@/lib/schemas";
export type { Entity } from "@/lib/schemas";
export type { MetricsDaily } from "@/lib/schemas";
export type { Benchmark } from "@/lib/schemas";
export type { PaidTier } from "@/lib/schemas";
export type { ComparisonPage } from "@/lib/schemas";
export type { Offer } from "@/lib/schemas";
export type { CatalogDaily } from "@/lib/schemas";