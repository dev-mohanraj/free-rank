import { it, expect } from "vitest";
import { metricsDaily } from "@/data/seed";
import { streak } from "./refresh";
import { movement, segments } from "./rankings";

it("counts consecutive UTC success days once, including before today's scheduled run", () => {
  const days = ["2026-12-17", "2026-12-17", "2026-12-16", "2026-12-14"];
  expect(streak(days, new Date("2026-12-18T05:00Z"))).toBe(2);
  expect(streak(days, new Date("2026-12-19T00:00Z"))).toBe(0);
});

it("compares consecutive ranks only within a scoring version", () => {
  const a = { ...metricsDaily[0], date: new Date("2026-12-01"), rank: 4 };
  const b = { ...a, date: new Date("2026-12-02"), rank: 2 };
  const c = { ...a, date: new Date("2026-12-04") };
  expect(movement(a, undefined, true)).toBe("new");
  expect(movement(b, a)).toBe(2);
  expect(movement({ ...b, rank: 5 }, a)).toBe(-1);
  expect(movement({ ...b, scoreVersion: "other" }, a)).toBeNull();
  expect(segments([c, b, a])).toEqual([[a, b], [c]]);
});
