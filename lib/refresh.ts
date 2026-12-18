import { z } from "zod";

export const runSummary = z.object({
  sources: z.record(z.string(), z.enum(["ok", "failed", "warning", "skipped"])),
  verifiedCandidates: z.array(z.string().regex(/^[a-f0-9]{64}$/)).optional(),
  alerts: z.array(z.string()),
  ranked: z.number().int().nonnegative(),
  missing: z.array(z.string()),
  unranked: z.array(z.object({ id: z.string().uuid(), slug: z.string() })),
});
export type Summary = z.infer<typeof runSummary>;

export function streak(days: string[], now = new Date()) {
  const successes = new Set(days);
  const key = (offset: number) => new Date(now.getTime() - offset * 86400000).toISOString().slice(0, 10);
  const first = successes.has(key(0)) ? 0 : 1;
  let length = 0;
  while (successes.has(key(length + first))) length++;
  return length;
}
