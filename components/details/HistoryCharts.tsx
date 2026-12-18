import { segments } from "@/lib/rankings";
import type { MetricsDaily } from "@/lib/schemas";

const day = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const format = new Intl.NumberFormat("en");

export function HistoryCharts({ rows }: { rows: MetricsDaily[] }) {
  if (rows.length < 2) return null;
  const parts = segments(rows);
  const start = Math.min(...rows.map(row => +row.date));
  const end = Math.max(...rows.map(row => +row.date));
  const worst = Math.max(2, ...rows.map(row => row.rank));
  const x = (row: MetricsDaily) => 10 + 300 * (+row.date - start) / Math.max(1, end - start);
  return <div className="my-5 grid gap-4 sm:grid-cols-2">
    {(["rank", "freeScore"] as const).map(key => {
      const rank = key === "rank";
      const title = rank ? "Overall rank" : "Free Score";
      const y = (row: MetricsDaily) => 10 + 96 * (rank ? (row.rank - 1) / (worst - 1) : 1 - row.freeScore / 100);
      return <figure key={key} className="rounded-xl border border-border-1 bg-surface-1 p-4">
        <figcaption className="flex justify-between gap-2 text-sm"><strong>{title}</strong>
          <span className="text-text-1">{rank ? "#1 at top · #" + format.format(worst) + " at bottom" : "0–100"}</span>
        </figcaption>
        <svg role="img" aria-label={title + " over time. Daily values follow below."} viewBox="0 0 320 116"
          className="my-2 w-full text-accent">
          {[10,58,106].map(height => <path key={height} d={"M10 "+height+"h300"} stroke="currentColor" opacity=".2" />)}
          {parts.map(group => <polyline key={group[0].id} fill="none" stroke="currentColor" strokeWidth="2"
            points={group.map(row => x(row) + "," + y(row)).join(" ")} />)}
          {rows.map(row => <circle key={row.id} cx={x(row)} cy={y(row)} r="3" fill="currentColor">
            <title>{day.format(row.date)} · {format.format(row[key])}</title>
          </circle>)}
        </svg>
        <div className="flex justify-between text-xs text-text-1"><span>{day.format(start)}</span><span>{day.format(end)}</span></div>
      </figure>;
    })}
  </div>;
}
