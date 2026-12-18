import type { MetricsDaily } from "./schemas";

export type Standing = Pick<MetricsDaily, "rank" | "date" | "source" | "freeScore" | "scoreVersion"> & {
  movement: number | "new" | null;
};

export function movement(latest: MetricsDaily, previous?: MetricsDaily, first = false): Standing["movement"] {
  if (first) return "new";
  if (!previous || previous.scoreVersion !== latest.scoreVersion ||
      latest.date.getTime() - previous.date.getTime() !== 86_400_000) return null;
  return previous.rank - latest.rank;
}

const number = new Intl.NumberFormat("en");
export function movementText(value: Standing["movement"]) {
  if (value === null) return "";
  if (value === "new") return "New";
  if (!value) return "Unchanged";
  return (value > 0 ? "↑ Rising " : "↓ Falling ") + number.format(Math.abs(value));
}

export function segments(rows: MetricsDaily[]) {
  const result: MetricsDaily[][] = [];
  for (const row of [...rows].sort((a, b) => +a.date - +b.date)) {
    const group = result.at(-1);
    if (!group || movement(row, group.at(-1)) === null) result.push([row]);
    else group.push(row);
  }
  return result;
}
