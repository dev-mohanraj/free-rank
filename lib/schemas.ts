import { z } from "zod";

export const categorySchema = z.object({
  id: z.string().uuid(),
  slug: z.string().min(1).max(64),
  name: z.string().min(1).max(128),
  description: z.string().max(500).optional(),
  icon: z.string().optional(),
  order: z.number().int().nonnegative().default(0),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const providerSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().min(1).max(64),
  name: z.string().min(1).max(128),
  website: z.string().url().optional(),
  logo: z.string().url().optional(),
  hostingType: z.enum(["downloadable", "cloud-only", "inbuilt"]),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const entitySchema = z.object({
  id: z.string().uuid(),
  slug: z.string().min(1).max(128),
  name: z.string().min(1).max(256),
  categoryId: z.string().uuid(),
  providerId: z.string().uuid(),
  description: z.string().max(2000),
  shortDescription: z.string().max(280).optional(),
  website: z.string().url().optional(),
  docsUrl: z.string().url().optional(),
  repoUrl: z.string().url().nullable(),
  license: z.string().max(128).optional(),
  isPublished: z.boolean().default(false),
  freeScore: z.number().int().min(0).max(100).default(0),
  starRating: z.number().min(0).max(5).step(0.5).default(0),
  downloads: z.number().int().nonnegative().default(0),
  globalUsage: z.number().int().nonnegative().default(0),
  contextWindow: z.number().int().positive().nullable(),
  pricingUrl: z.string().url().optional(),
  freeTierFacts: z.array(
    z.object({
      label: z.string().min(1).max(64),
      value: z.string().min(1).max(128),
      source: z.string().min(1).max(128),
      sourceUrl: z.string().url(),
      asOf: z.coerce.date(),
    })
  ).default([]),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const metricsDailySchema = z.object({
  id: z.string().uuid(),
  entityId: z.string().uuid(),
  date: z.coerce.date(),
  freeScore: z.number().int().min(0).max(100),
  rank: z.number().int().positive(),
  categoryRank: z.number().int().positive(),
  catalogSize: z.number().int().positive(),
  scoreVersion: z.string(),
  downloads: z.number().int().nonnegative().optional(),
  globalUsage: z.number().int().nonnegative().optional(),
  starRating: z.number().min(0).max(5).step(0.5).optional(),
  attribution: z.record(z.number()).optional(),
  createdAt: z.coerce.date(),
});

export const benchmarkSchema = z.object({
  id: z.number().int().positive(),
  entityId: z.string().uuid(),
  name: z.string().min(1).max(128),
  score: z.number(),
  unit: z.string().default("%"),
  sourceUrl: z.string().url().optional(),
  asOf: z.coerce.date(),
});

export const paidTierSchema = z.object({
  id: z.string().uuid(),
  entityId: z.string().uuid(),
  name: z.string().min(1).max(128),
  priceMonthly: z.number().nonnegative().optional(),
  priceYearly: z.number().nonnegative().optional(),
  currency: z.string().length(3).default("USD"),
  limits: z.record(z.unknown()).default({}),
  features: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const comparisonPageSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().min(1).max(256),
  entityAId: z.string().uuid(),
  entityBId: z.string().uuid(),
  verdict: z.string().max(500).optional(),
  status: z.enum(["draft", "published", "noindex"]).default("draft"),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const offerSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().min(1).max(128),
  label: z.string().min(1).max(128),
  url: z.string().url(),
  type: z.enum(["affiliate", "sponsor", "ad"]),
  isActive: z.boolean().default(true),
  allowedHosts: z.array(z.string()).default([]),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const clickSchema = z.object({
  id: z.string().uuid(),
  offerId: z.string().uuid(),
  country: z.string().length(2).optional(),
  referrer: z.string().optional(),
  userAgent: z.string().optional(),
  createdAt: z.coerce.date(),
});

export const catalogDailySchema = z.object({
  date: z.coerce.date(),
  published: z.number().int().nonnegative(),
  added: z.number().int().nonnegative(),
  removed: z.number().int().nonnegative(),
  medianScore: z.number().min(0).max(100).optional(),
});

export type Category = z.infer<typeof categorySchema>;
export type Provider = z.infer<typeof providerSchema>;
export type Entity = z.infer<typeof entitySchema>;
export type MetricsDaily = z.infer<typeof metricsDailySchema>;
export type Benchmark = z.infer<typeof benchmarkSchema>;
export type PaidTier = z.infer<typeof paidTierSchema>;
export type ComparisonPage = z.infer<typeof comparisonPageSchema>;
export type Offer = z.infer<typeof offerSchema>;
export type Click = z.infer<typeof clickSchema>;
export type CatalogDaily = z.infer<typeof catalogDailySchema>;