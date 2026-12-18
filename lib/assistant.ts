import { z } from "zod";
import { draftSchema, type Candidate, type State } from "./publication";
import { runSummary } from "./refresh";

export const botRequest = z.object({
  scope: z.enum(["all", "model", "tool"]),
  run: z.string().uuid(),
  identities: z.array(z.string().regex(/^[a-f0-9]{64}$/)).min(1).max(20),
});
export type BotRequest = z.infer<typeof botRequest>;
type Row = Candidate & { state: State; previousId: number; stored: boolean };
type Run = { id: string; status: string; startedAt: Date; summary: unknown };

export function reviewPlan(entries: Row[], touched: Set<string>, run?: Run, now = Date.now()) {
  const summary = runSummary.safeParse(run?.summary);
  const age = now - (run?.startedAt.getTime() ?? 0);
  const valid = run && ["success", "empty"].includes(run.status) && age >= 0 && age <= 36 * 3600000;
  const verified = new Set(valid && summary.success ? summary.data.verifiedCandidates : []);
  const names = new Map<string, number>();
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const item of entries) {
    const key = normalize(item.name);
    names.set(key, (names.get(key) ?? 0) + 1);
  }
  const rows = entries.filter(item => item.state === "Pending").map(item => {
    const reason = !item.curated ? "Manual or imported draft" :
      item.stored || item.previousId || touched.has(item.name) ? "Previously reviewed or edited" :
      names.get(normalize(item.name)) !== 1 ? "Possible duplicate" :
      !item.eligible ? "Check source · " + item.status :
      !draftSchema.safeParse(item).success ? "Incomplete listing" :
      !valid ? "Needs a successful refresh within 36 hours" :
      !verified.has(item.identity) ? "No matching verification in the latest refresh" : "";
    return { name: item.name, kind: item.kind, slug: item.slug, identity: item.identity, reason };
  });
  return { rows, run: run?.id ?? "", started: run?.startedAt.toISOString() };
}
