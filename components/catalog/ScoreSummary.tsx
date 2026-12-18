import { movementText, type Standing } from "@/lib/rankings";

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function ScoreSummary({ row }: { row?: Standing }) {
  if (!row?.source) return <p className="text-sm text-text-1">Awaiting first ranking</p>;
  return <div className="min-w-0 space-y-2 text-sm">
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <strong className="rounded-md bg-accent-bg px-2 py-1 text-accent">#{number.format(row.rank)}</strong>
      <strong className="tabular-nums">Free Score {number.format(row.freeScore)}</strong>
      <span className={typeof row.movement === "number" && row.movement < 0 ? "text-warning" : "text-success"}>{movementText(row.movement)}</span>
    </div>
    <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-surface-3">
      <div className="h-full rounded-full bg-accent" style={{width: row.freeScore + "%"}} />
    </div>
    <p className="text-xs text-text-1">{row.source} · {date.format(row.date)} UTC</p>
  </div>;
}
