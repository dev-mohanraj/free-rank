import { ScoreSummary } from "@/components/catalog/ScoreSummary";
import { movement } from "@/lib/rankings";
import { isDemoMode } from "@/lib/env";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { Repository } from "@/lib/repo";
import type { Entity } from "@/lib/schemas";

const HistoryCharts = dynamic(() => import("./HistoryCharts").then(module => module.HistoryCharts));
const hosting = { downloadable: "Downloadable", "cloud-only": "Cloud only", inbuilt: "Built in" };
const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });

export async function EntityDetails({ entity, repo }: { entity: Entity; repo: Repository }) {
  const [categories, providers, benchmarks, entries, history] = await Promise.all([
    repo.getCategories(), repo.getProviders(), repo.getBenchmarks(entity.id), repo.getPublishedEntities(),
    repo.getMetricsDaily(entity.id, 30),
  ]);
  const category = categories.find(c => c.id === entity.categoryId);
  const provider = providers.find(p => p.id === entity.providerId);
  const alternatives = entries.filter(e => e.id !== entity.id &&
    (e.categoryId === entity.categoryId || e.additionalCategoryIds?.includes(entity.categoryId)));
  const snapshots = history.filter(row => isDemoMode || (row.source && row.sourceUrl));
  const latest = snapshots[0];
  const evidence = benchmarks.filter(b => b.sourceUrl);
  const facts = [
    ["Provider", provider?.name],
    ["Provider access", provider && hosting[provider.hostingType]],
    ["Listed license", entity.license],
    ["Free allowance", undefined],
    ["Commercial rights", undefined],
  ];
  const application = {
    "@context": "https://schema.org", "@type": "SoftwareApplication",
    name: entity.name, applicationCategory: category?.name,
  };
  return (
    <main className="page-main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(application).replace(/</g, "\\u003c") }} />
      <div className="site-container page-content">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/categories">Categories</Link>
          {category && <Link href={`/categories/${category.slug}`}>{category.name}</Link>}
        </nav>
        <div className="grid items-center gap-6 rounded-2xl border border-border-1 bg-surface-1 p-5 sm:p-7 lg:grid-cols-[2fr_1fr]">
        <header className="min-w-0 space-y-3">
          <p className="eyebrow">AI {entity.kind}</p>
          <h1 className="wrap-anywhere text-3xl font-bold tracking-tight sm:text-5xl">{entity.name}</h1>
          <p className="break-words">{entity.description}</p>
          {(entity.pricingUrl || entity.docsUrl) && <p className="break-all text-sm text-text-1">Source · {entity.pricingUrl || entity.docsUrl}</p>}
          <Link className="site-nav-cta mt-4" href={`/compare?q=${entity.slug}`}>Compare {entity.name}</Link>
        </header>
        <aside className="space-y-3 rounded-xl border border-border-1 bg-surface-0 p-4">
          <p className="eyebrow">{isDemoMode ? "Demo snapshot" : "Latest observation"}</p>
          <ScoreSummary row={latest && { ...latest, source: isDemoMode ? "Demo fixtures" : latest.source,
            movement: movement(latest, snapshots[1]) }} />
          <Link className="text-sm font-semibold" href="/leaderboard">See all rankings →</Link>
        </aside>
        </div>
        <section className="content-section">
          <h2>Before you switch</h2>
          <dl className="my-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {facts.map(([key, value]) => (
              <div key={key} className="space-y-1 rounded-xl border border-border-0 bg-surface-1 p-4 wrap-anywhere">
                <dt className="text-text-1">{key}</dt><dd>{value ?? "Unverified"}</dd>
              </div>
            ))}
          </dl>
          <p className="text-text-1">Check the provider’s terms before using this {entity.kind} for client work.</p>
        </section>
        <section className="content-section">
          <h2>Ranking history</h2>
          {snapshots.length ? <>
            <p className="my-3 text-sm text-text-1">Daily snapshots · Target refresh 12:00 UTC · <Link className="text-accent underline" href="/methodology">How Free Score works</Link></p>
            <HistoryCharts rows={snapshots} />
            <ol className="divide-y divide-border-0">
              {snapshots.map(row => (
                <li key={row.id} className="py-3">
                  <div className="flex flex-wrap justify-between gap-2">
                    <time dateTime={row.date.toISOString()}>{date.format(row.date)}</time>
                    <strong>#{number.format(row.rank)} of {number.format(row.catalogSize)}</strong>
                    <span>Category #{number.format(row.categoryRank)}</span>
                    <span>Free Score {number.format(row.freeScore)}</span>
                  </div>
                  <p className="mt-2 break-all text-sm text-text-1">
                    {isDemoMode ? "Demo · metrics-daily.json" : row.source + " · " + row.sourceUrl} · {row.scoreVersion}
                  </p>
                </li>
              ))}
            </ol>
          </> : <p className="my-3 text-text-1">No sourced ranking snapshots yet.</p>}
        </section>
        {evidence.length > 0 && (
          <section className="content-section">
            <h2>Benchmarks</h2>
            {evidence.map(b => (
              <div key={b.id} className="border-b border-border-0 py-3">
                <p>{b.name} · {number.format(b.score)}{b.unit}</p>
                <p className="break-all text-sm text-text-1">{date.format(new Date(b.asOf))} · {b.sourceUrl}</p>
              </div>
            ))}
          </section>
        )}
        {alternatives.length > 0 && (
          <section className="content-section">
            <h2>Also in {category?.name ?? "this category"}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {alternatives.map(e => <li key={e.id}><Link className="block rounded-xl border border-border-1 p-4 font-semibold hover:border-accent" href={`/models/${e.slug}`}>{e.name}</Link></li>)}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
