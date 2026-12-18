import Link from "next/link";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { cacheTags } from "@/lib/cache-tags";
import { compareSnapshots } from "@/lib/changes";
import { isDemoMode } from "@/lib/env";
import type { Repository } from "@/lib/repo";
import { movementText } from "@/lib/rankings";
import changes from "@/data/verified-plan-changes.json";
import { Signal } from "./Signal";

const date = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
const iso = (day: Date) => day.toISOString().slice(0, 10);
const filters = { all: "All listings", added: "Added", moves: "Rank changes", waiting: "Unranked" };
const verified = z.array(z.object({
  slug: z.string().min(1), date: z.string().date(), before: z.string().min(1), after: z.string().min(1),
  source: z.string().min(1), sourceUrl: z.string().url().startsWith("https://"),
})).parse(changes);

type Props = { repo: Repository; day?: string; filter?: string };
export async function ChangeHistory({ repo, day, filter }: Props) {
  const snapshots = await repo.getCatalogDaily(90);
  const index = Math.max(0, snapshots.findIndex(row => iso(row.date) === day));
  const current = snapshots[index];
  const previous = snapshots[index + 1];
  const heading = <header className="flex items-center justify-between gap-4 py-8 md:py-10">
    <div>
      <p className="eyebrow flex items-center gap-2"><span className="size-2 rounded-full bg-success"/>Catalog changes</p>
      <h1 className="mt-3 mb-4 text-4xl font-extrabold tracking-tight md:text-6xl">What’s <span className="text-accent">changed?</span></h1>
      <p className="max-w-xl text-text-1 sm:text-lg">Track new listings, rank changes and updates to free plans.</p>
    </div>
    <Signal />
  </header>;
  if (!current) return <main className="site-container page-main pb-16 changes-page">{heading}
    <h2 className="mb-3 text-xl font-semibold">No catalog snapshots yet</h2>
    <Link href="/categories" className="text-accent underline">Explore categories</Link>
  </main>;

  const load = async () => compareSnapshots(await repo.getChangeWindow(current.date, previous?.date), current, previous);
  const [batch, entities] = await Promise.all([
    isDemoMode ? load() : unstable_cache(load, ["catalog-window-v1", iso(current.date), previous ? iso(previous.date) : ""],
      { tags: [cacheTags.snapshots], revalidate: 300 })(),
    repo.getPublishedEntities(),
  ]);
  // Recheck publication on every request, including when viewing older snapshots.
  const byId = new Map(entities.map(entity => [entity.id, entity]));
  const events = verified.filter(event => !isDemoMode && entities.some(entity => entity.slug === event.slug))
    .sort((a,b) => b.date.localeCompare(a.date));
  const selected = filter && Object.hasOwn(filters, filter) ? filter : "all";
  const rows = batch.rows.flatMap(row => {
    const entity = byId.get(row.id);
    if (!entity || (selected === "waiting" && row.rank) || (selected === "added" && !row.added)
      || (selected === "moves" && !row.delta)) return [];
    return [{ ...row, entity }];
  });
  const href = (value: string, key: string) => "/changes?" + new URLSearchParams({ day: value, filter: key });
  const stats = [
    ["Published", current.published, "text-text-0"],
    ["Ranked", batch.complete ? batch.ranked : null, "text-accent"],
    ["Unranked", batch.complete ? current.published - batch.ranked : null, "text-warning"],
    ["Snapshots · 90 days", snapshots.length, "text-success"],
  ] as const;
  return <main className="site-container page-main pb-16 changes-page">
    {heading}
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border-1 bg-border-0 sm:grid-cols-4">
      {stats.map(([label, value, color]) => <div key={label} className="bg-surface-1 px-4 py-4 md:px-6">
        <dt className="text-sm font-medium text-text-1">{label}</dt>
        <dd className={"mt-1 text-3xl font-bold tabular-nums " + color}>{value === null ? "—" : number.format(value)}</dd>
      </div>)}
    </dl>
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]">
      <section className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold tracking-tight"><time dateTime={iso(current.date)}>{date.format(current.date)}</time></h2>
          <span className="rounded-full bg-accent-bg px-3 py-1 text-xs font-semibold text-accent">
            {batch.baseline ? "First snapshot" : index === 0 ? "Latest snapshot" : "Past snapshot"}</span>
        </div>
        <p className="mt-2 text-sm text-text-1">{batch.baseline
          ? "This is our starting point. Rank changes need two consecutive days of data."
          : number.format(current.added) + " added · " + number.format(current.removed) + " removed since the previous snapshot."}</p>
        <nav className="my-5 flex flex-wrap gap-1 sm:gap-2" aria-label="Filter snapshot">
          {Object.entries(filters).map(([key, label]) => <Link key={key} scroll={false} href={href(iso(current.date), key)}
            aria-current={selected === key ? "page" : undefined}
            className={"rounded-full border px-2 py-3 text-xs font-semibold sm:px-3 sm:py-2 sm:text-sm " + (selected === key
              ? "border-accent bg-accent text-on-accent" : "border-border-1 text-text-1 hover:border-accent")}>{label}</Link>)}
        </nav>
        {selected === "waiting" && <p className="mb-4 text-sm text-text-1">These listings had no verified ranking signal for this snapshot.</p>}
        <div className="overflow-hidden rounded-2xl border border-border-1">
          {!!rows.length && <div className="grid grid-cols-[minmax(0,1fr)_4rem_4rem] sm:grid-cols-[3fr_1fr_1fr] gap-2 bg-surface-2 px-4 py-3 text-xs font-semibold tracking-wide text-text-1">
            <span>Model or tool</span><span className="text-right">Rank</span><span className="text-right">Free Score</span>
          </div>}
          <ul className="divide-y divide-border-0">
            {rows.map(row => <li key={row.id}>
              <Link href={"/models/" + row.entity.slug} className="snapshot-entry group grid grid-cols-[minmax(0,1fr)_4rem_4rem] sm:grid-cols-[3fr_1fr_1fr] items-center gap-2 px-4 py-4 text-sm hover:bg-surface-1 sm:text-base">
                <span className="flex min-w-0 flex-wrap items-center gap-2 font-semibold wrap-anywhere group-hover:text-accent">
                  {row.entity.name}
                  {row.added && <span className="text-xs text-success">Added</span>}
                </span>
                <span className="text-right tabular-nums">{row.rank ? "#" + number.format(row.rank) : <span className="text-xs text-warning">Unranked</span>}
                  {typeof row.delta === "number" && row.delta !== 0 && <span className={"block text-xs " + (row.delta > 0 ? "text-success" : "text-danger")}>
                    {movementText(row.delta)} from #{row.priorRank}</span>}
                </span>
                <span className="text-right font-mono font-semibold text-accent">{row.score === undefined ? "—" : number.format(row.score)}</span>
              </Link>
            </li>)}
          </ul>
          {!rows.length && <p className="p-6 text-text-1">{!batch.complete ? "Only catalog totals are available for this date." :
            batch.baseline && (selected === "moves" || selected === "added") ? "This snapshot sets the baseline. There’s no earlier snapshot to compare." :
            "No public listings match this filter."}</p>}
        </div>
        <p className="mt-4 text-sm text-text-1">{isDemoMode ? "Demo data from FreeRank fixtures" : "Source · FreeRank daily catalog snapshots"} · <Link className="text-accent underline" href="/methodology">How scoring works</Link></p>
      </section>
      <aside className="grid gap-5">
        <section className="rounded-2xl border border-border-1 bg-surface-1 p-5">
          <h2 className="text-lg font-bold">Snapshot history</h2>
          <p className="mt-1 text-sm text-text-1">Daily target · 12:00 UTC</p>
          <ol className="mt-4 max-h-72 space-y-1 overflow-auto">
            {snapshots.map((row, i) => <li key={iso(row.date)}>
              <Link href={href(iso(row.date), "all")} aria-current={i === index ? "date" : undefined}
                className={"flex items-center justify-between gap-2 rounded-lg p-3 text-sm font-medium hover:underline " +
                (i === index ? "bg-accent-bg text-accent" : "text-text-1")}>
                <time dateTime={iso(row.date)}>{date.format(row.date)}</time><span>{number.format(row.published)} listed</span>
              </Link>
            </li>)}
          </ol>
        </section>
        <section className="rounded-2xl border border-border-1 p-5">
          <h2 className="text-lg font-bold">Free-tier updates</h2>
          {!events.length && <p className="mt-2 text-sm leading-relaxed text-text-1">No verified free-tier changes yet. We check plan limits before reporting a change.</p>}
          {events.map(event => <article key={event.date + event.slug + event.after} className="mt-4 text-sm">
            <time className="text-text-1">{date.format(new Date(event.date))}</time>
            <Link className="block font-semibold text-accent" href={"/models/" + event.slug}>{entities.find(entity => entity.slug === event.slug)?.name}</Link>
            <p>{event.before} → {event.after}</p><p className="text-text-1">Source · {event.source}</p>
          </article>)}
        </section>
      </aside>
    </div>
  </main>;
}
