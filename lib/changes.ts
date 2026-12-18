import { movement } from "./rankings";
import type { Repository } from "./repo";
import type { CatalogDaily } from "./schemas";

type WindowData = Awaited<ReturnType<Repository["getChangeWindow"]>>;

export function compareSnapshots(data: WindowData, current: CatalogDaily, previous?: CatalogDaily) {
  const members = (day?: CatalogDaily) => {
    const ids = new Set<string>();
    const ranks = new Map<string, WindowData["metrics"][number]>();
    if (day) {
      for (const row of data.metrics) if (+row.date === +day.date) {
        ids.add(row.entityId);
        ranks.set(row.entityId, row);
      }
      for (const row of data.unranked) if (+row.date === +day.date) ids.add(row.id);
    }
    return { ids, ranks, complete: ids.size === day?.published };
  };
  const now = members(current);
  const before = members(previous);
  const rows = Array.from(now.ids, id => {
    const row = now.ranks.get(id);
    const prior = before.ranks.get(id);
    const delta = row && !data.baseline ? movement(row, prior) : null;
    return {
      id, rank: row?.rank, score: row?.freeScore, delta,
      priorRank: delta === null ? undefined : prior?.rank,
      added: !data.baseline && before.complete && !before.ids.has(id),
    };
  }).sort((a,b) => (a.rank ?? Infinity) - (b.rank ?? Infinity));
  return { rows, baseline: data.baseline, complete: now.complete, ranked: now.ranks.size };
}
