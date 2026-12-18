import { monitorData } from "@/db/refresh";
import { runSummary, streak } from "@/lib/refresh";

const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "medium", timeZone: "UTC" });
const number = new Intl.NumberFormat("en");

export async function RefreshMonitor() {
  const rows = await monitorData().catch(() => undefined);
  if (!rows) return <p role="alert">{rows === null ? "Apply the refresh history migration." : "Could not load refresh history."}</p>;
  const successes = rows.flatMap(row => row.status === "success" && row.finishedAt ? [row.finishedAt] : []);
  const days = successes.map(day => day.toISOString().slice(0, 10));
  const now = new Date();
  return <section className="space-y-4">
    <h2 className="text-xl font-semibold">Refresh status</h2>
    <p>Daily target · 12:00 UTC (5:30 PM IST)</p>
    {!rows.length && <p>No refresh attempts recorded.</p>}
    <p>Last success · {successes.length ? date.format(successes[0]) + " UTC" : "None"} · {number.format(streak(days, now))} consecutive successful days (goal 7)</p>
    {rows.map((row, index) => {
      const result = runSummary.safeParse(row.summary);
      const data = result.success ? result.data : null;
      const overdue = row.status === "running" && +now - +row.startedAt > 600000;
      return <details key={row.startedAt.toISOString() + index} open={index === 0}
        className="space-y-3 rounded-xl border border-border-1 p-4">
        <summary className="cursor-pointer font-semibold">{date.format(row.startedAt)} UTC · {overdue ? "Running longer than 10 minutes" : row.status}
          {data && " · " + number.format(data.ranked) + " ranked"}</summary>
        {data ? <>
          <dl className="grid gap-2 sm:grid-cols-2">{Object.entries(data.sources).map(([name, status]) =>
            <div key={name} className="flex justify-between gap-2 bg-surface-1 p-2">
              <dt>{name}</dt><dd className={status === "ok" ? "text-accent" : "text-warning"}>{status}</dd>
            </div>)}</dl>
          {data.alerts.map(alert => <p className="text-warning" key={alert}>{alert}</p>)}
          {!!data.missing.length && <p>Missing required signals · {data.missing.join(", ")}</p>}
          {!!data.unranked.length && <p>No verified ranking signal · {data.unranked.map(item => item.slug).join(", ")}</p>}
        </> : <p>Source results unavailable.</p>}
      </details>;
    })}
  </section>;
}
