import { z } from "zod";
import subscriptions from "@/data/seed/subscriptions.json";

const subscription = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  monthlyPrice: z.number().finite().nonnegative(),
  candidateSlugs: z.array(z.string().min(1)),
});

export const PAID_TOOLS = subscription.array().parse(subscriptions);

export function getPaidMatches(q: string): string[] {
  const query = q.trim().toLowerCase();
  if (!query) return [];
  return [...new Set(PAID_TOOLS.filter(tool =>
    tool.name.toLowerCase().includes(query) || tool.id === query
  ).flatMap(tool => tool.candidateSlugs))];
}
