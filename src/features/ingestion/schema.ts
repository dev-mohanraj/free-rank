import { z } from "zod";

const text = z.string().trim().min(1);
const count = z.number().int().safe().nonnegative();
const timestamp = z.string().datetime({ offset: true });
const price = z.string().regex(/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/)
  .refine(value => Number.isFinite(Number(value)), "Invalid price");

export const pricingSchema = z.object({
  prompt: price,
  completion: price,
  overrides: z.array(z.record(z.string(), z.unknown())).optional(),
}).catchall(price);

export const openRouterSchema = z.object({
  data: z.array(z.object({
    id: text,
    name: text,
    context_length: count.positive(),
    hugging_face_id: z.string().trim().nullish(),
    architecture: z.object({ modality: text }),
    pricing: pricingSchema,
  })).min(1),
}).refine(({ data }) => new Set(data.map(row => row.id)).size === data.length, "Duplicate OpenRouter ID");

export const huggingFaceSchema = z.array(z.object({
  id: text,
  private: z.literal(false),
  downloads: count,
  likes: count,
  tags: z.array(z.string()),
  lastModified: timestamp,
})).min(1).refine(rows => new Set(rows.map(row => row.id)).size === rows.length, "Duplicate Hub ID");

const repository = z.string().regex(/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/);
export const repoMapSchema = z.record(z.string().regex(/^[a-z0-9][a-z0-9.-]*$/), repository)
  .refine(map => Object.keys(map).length > 0, "Missing GitHub mappings");

export const githubSchema = z.object({
  full_name: repository,
  private: z.literal(false),
  stargazers_count: count,
  pushed_at: timestamp.nullable(),
  license: z.object({ spdx_id: text.nullable() }).nullable(),
});

export type Pricing = z.infer<typeof openRouterSchema>["data"][number]["pricing"];
