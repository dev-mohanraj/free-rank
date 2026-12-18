import { z } from "zod";

export const scoreWeights = {
  quality: 0.35, popularity: 0.25, savings: 0.2, reliability: 0.1, community: 0.1,
} as const;
export const coldWeights = { ...scoreWeights, quality: 0.41, popularity: 0.29, community: 0 } as const;
export const communityThreshold = 100;
export const providerLimit = 3;

const observation = z.object({
  value: z.number().finite().nonnegative(),
  source: z.string().trim().min(1),
  sourceUrl: z.string().url().startsWith("https://"),
  asOf: z.string().datetime(),
  ingestedAt: z.string().datetime(),
}).strict().refine(row => Date.parse(row.asOf) <= Date.parse(row.ingestedAt), "Observation postdates ingestion");

const count = observation.refine(row => Number.isSafeInteger(row.value), "Expected a count");
const signals = z.object({
  elo: observation, analysis: observation,
  tokens: count, downloads: count, stars: count,
  // Paid monthly price divided by estimated monthly free value, in the same currency.
  savingsRatio: observation,
  reliability: observation.refine(row => row.value <= 1),
  // Only aggregate first-party signals for the preceding seven days.
  views: count, saves: count, organicClicks: count,
}).partial().strict().refine(data => Object.values(data).some(Boolean));

export const scoreBatch = z.array(z.object({
  id: z.string().uuid(), name: z.string().trim().min(1),
  categoryId: z.string().uuid(), providerId: z.string().uuid(), signals,
}).strict()).min(1).refine(rows => new Set(rows.map(row => row.id)).size === rows.length,
  "Duplicate entity in scoring batch");

type Entry = z.infer<typeof scoreBatch>[number];
type Read = (entry: Entry) => number | undefined;

function median(sorted: number[]) {
  const middle = Math.floor(sorted.length / 2);
  return (sorted[middle] + sorted[Math.floor((sorted.length - 1) / 2)]) / 2;
}

function normalizer(rows: Entry[], read: Read, log = false) {
  const global: number[] = [];
  const groups = new Map<string, number[]>();
  const transform = (value: number) => log ? Math.log1p(value) : value;
  for (const row of rows) {
    const value = read(row);
    if (value === undefined) continue;
    const group = groups.get(row.categoryId) ?? [];
    group.push(transform(value));
    global.push(transform(value));
    groups.set(row.categoryId, group);
  }
  global.sort((a, b) => a - b);
  const stats = new Map<string, { center: number; deviation: number }>();
  for (const [category, values] of groups) {
    const center = values.length < 5 ? median(global) :
      values.reduce((mean, value, index) => mean + (value - mean) / (index + 1), 0);
    const deviation = Math.sqrt(values.reduce((sum, v) => sum + (v - center) ** 2, 0) / values.length);
    stats.set(category, { center, deviation: deviation || 1 });
  }
  return (entry: Entry) => {
    const group = stats.get(entry.categoryId);
    const value = read(entry);
    if (!group || value === undefined) return 0.5;
    const zScore = (transform(value) - group.center) / group.deviation;
    return (Math.max(-3, Math.min(3, zScore)) + 3) / 6;
  };
}

function activity({ signals: s }: Entry) {
  if (!s.views && !s.saves && !s.organicClicks) return undefined;
  return (s.views?.value ?? 0) + 3 * (s.saves?.value ?? 0) + (s.organicClicks?.value ?? 0);
}

function diversify<T extends Entry>(rows: T[]) {
  const head: T[] = [];
  const tail: T[] = [];
  const counts = new Map<string, number>();
  for (const row of rows) {
    const used = counts.get(row.providerId) ?? 0;
    if (head.length < 10 && used < providerLimit) {
      counts.set(row.providerId, used + 1);
      head.push(row);
    } else tail.push(row);
  }
  // A small pool may lack ten eligible entries. Retain every entity in the full list.
  return { ordered: head.concat(tail), featured: head.length };
}

// Pure preview. No fixture scores, commercial fields or database writes enter this calculation.
export function scoreCatalog(input: unknown) {
  const rows = scoreBatch.parse(input).sort((a, b) => a.id.localeCompare(b.id));
  const elo = normalizer(rows, row => row.signals.elo?.value);
  const analysis = normalizer(rows, row => row.signals.analysis?.value);
  const tokens = normalizer(rows, row => row.signals.tokens?.value, true);
  const downloads = normalizer(rows, row => row.signals.downloads?.value, true);
  const stars = normalizer(rows, row => row.signals.stars?.value, true);
  const community = normalizer(rows, activity, true);
  const total = rows.reduce((sum, row) => sum + (activity(row) ?? 0), 0);
  const weights = total < communityThreshold ? coldWeights : scoreWeights;
  const ranked = rows.map(row => {
    const ratio = row.signals.savingsRatio?.value;
    const breakdown = {
      quality: 0.6 * elo(row) + 0.4 * analysis(row),
      popularity: 0.5 * tokens(row) + 0.3 * downloads(row) + 0.2 * stars(row),
      savings: ratio === undefined ? 0.5 : Math.min(3, ratio) / 3,
      reliability: row.signals.reliability?.value ?? 0.5,
      community: community(row),
    };
    const sum = (Object.keys(weights) as (keyof typeof weights)[])
      .reduce((value, key) => value + weights[key] * breakdown[key], 0);
    return { ...row, version: "v1" as const, score: Math.round(sum * 1000) / 10, breakdown, weights };
  }).sort((a, b) => b.score - a.score || b.breakdown.popularity - a.breakdown.popularity ||
    a.name.localeCompare(b.name, "en") || a.id.localeCompare(b.id));

  const { ordered, featured } = diversify(ranked);
  const categoryRanks = new Map<string, number>();
  for (const category of new Set(rows.map(row => row.categoryId))) {
    diversify(ranked.filter(row => row.categoryId === category)).ordered
      .forEach((row, i) => categoryRanks.set(row.id, i + 1));
  }
  return ordered.map((row, i) => ({
    ...row, rank: i + 1, categoryRank: categoryRanks.get(row.id) ?? 1, isFeatured: i < featured,
  }));
}
