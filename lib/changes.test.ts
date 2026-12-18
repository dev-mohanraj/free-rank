import { expect, it } from "vitest";
import { metricsDaily } from "@/data/seed";
import { compareSnapshots } from "./changes";

const current = { date: new Date("2026-12-18"), published: 2, added: 2, removed: 0 };
const previous = { ...current, date: new Date("2026-12-17") };
const ranked = { ...metricsDaily[0], date: current.date, rank: 1 };
const unranked = [{ date: current.date, id: "tool" }];

it("separates the first snapshot from actual additions", () => {
  const first = compareSnapshots({ metrics: [ranked], unranked, baseline: true }, current);
  expect(first).toMatchObject({ complete: true, ranked: 1 });
  expect(first.rows.map(row => [row.added, row.delta])).toEqual([[false, null], [false, null]]);
});

it("uses all prior members for additions and comparable ranks for movement", () => {
  const prior = { ...ranked, date: previous.date, rank: 3 };
  const metrics = [ranked, prior];
  const data = { metrics, baseline: false, unranked: [...unranked, { date: previous.date, id: "other" }] };
  const result = compareSnapshots(data, { ...current, added: 1, removed: 1 }, previous);
  expect(result.rows[0]).toMatchObject({ delta: 2, priorRank: 3, added: false });
  expect(result.rows[1]).toMatchObject({ added: true, delta: null });
  const partial = compareSnapshots({ ...data, unranked }, current, previous);
  expect(partial.rows[1].added).toBe(false);
  const gap = compareSnapshots({ ...data, metrics: [ranked, { ...prior, date: new Date("2026-12-15") }] },
    current, { ...previous, date: new Date("2026-12-15") });
  expect(gap.rows[0].delta).toBeNull();
});
