import Link from "next/link";
import { isDemoMode } from "@/lib/env";
import type { CatalogDaily } from "@/lib/schemas";

const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const number = new Intl.NumberFormat("en");

export function ChangeHistory({ snapshots }: { snapshots: CatalogDaily[] }) {
  return (
    <main className="page-main">
      <div className="site-container page-content">
        <header className="page-intro">
          <p className="eyebrow">Catalog changes</p>
          <h1>Free yesterday. Still free today?</h1>
          <p>A new catalog entry can be an old favorite. We track catalog size separately from changes to free plans.</p>
        </header>
        {snapshots.length > 0 && (
          <section className="content-section">
            <h2>Catalog snapshots</h2>
            <p className="my-3 text-sm text-text-1">{isDemoMode ? "Demo data from FreeRank’s catalog-daily.json fixture" : "Source: FreeRank daily catalog snapshots"}</p>
            <ol className="divide-y divide-border-0">
              {snapshots.map(snapshot => {
                const day = new Date(snapshot.date);
                return (
                  <li key={day.toISOString()} className="flex flex-wrap justify-between gap-2 py-4">
                    <time dateTime={day.toISOString()}>{date.format(day)}</time>
                    <span>{number.format(snapshot.published)} published</span>
                    <span>{number.format(snapshot.added)} added · {number.format(snapshot.removed)} removed</span>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
        <section className="content-section">
          <h2>Free-tier updates</h2>
          <p className="my-3 text-text-1">No verified free-tier changes to show yet.</p>
          <Link href="/categories" className="text-accent underline">Explore categories</Link>
        </section>
      </div>
    </main>
  );
}
