import { ScoreSummary } from "@/components/catalog/ScoreSummary";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRepository } from "@/lib/repo/factory";
import { isDemoMode } from "@/lib/env";
import type { ComparisonPage, Entity } from "@/lib/schemas";

type Pair = [Entity, Entity];
type QueryValue = string | string[] | undefined;

function resolvePair(page: ComparisonPage, catalog: Map<string, Entity>): Pair | undefined {
  const a = catalog.get(page.entityAId);
  const b = catalog.get(page.entityBId);
  if (page.status === "published" && a && b && a.id !== b.id) return [a, b];
}

const publishedCatalog = cache(async (scenario?: string) => {
  const entities = await getRepository(scenario).getPublishedEntities();
  return new Map(entities.map((entity) => [entity.id, entity]));
});

export const getPublishedPair = cache(async (slug: string) => {
  const page = await getRepository().getComparisonPageBySlug(slug);
  if (!page) notFound();
  return resolvePair(page, await publishedCatalog()) ?? notFound();
});

export async function ComparisonBuilder({ initial, message, scenario }: { scenario?: string; initial?: QueryValue; message?: string }) {
  const [catalog, pages] = await Promise.all([publishedCatalog(scenario), getRepository(scenario).getComparisonPages()]);
  const entries = [...catalog.values()].sort((a, b) => a.name.localeCompare(b.name));
  const first = entries.find((entry) => entry.slug === initial);
  const links = pages.flatMap((page) => {
    const pair = resolvePair(page, catalog);
    return pair ? [{ slug: page.slug, pair }] : [];
  });

  return (
    <main className="site-container space-y-8 py-10">
      <header className="space-y-3">
        <p className="eyebrow">Side by side</p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Compare models and tools</h1>
        <p className="text-text-1">Pick two contenders. Check where they run and which terms apply.</p>
      </header>
      {message && <p role="alert">{message}</p>}
      {entries.length < 2 ? <p>We need two published entries to compare.</p> : (
        <form action="/compare/result" method="get" className="grid items-end gap-4 rounded-2xl border border-border-1 bg-surface-1 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
          {["a", "b"].map((key) => (
            <label key={key} className="grid min-w-0 gap-2">
              {key === "a" ? "First choice" : "Second choice"}
              <select className="form-field w-full" required name={key} defaultValue={key === "a" ? first?.slug ?? "" : ""}>
                <option value="">Choose a model or tool</option>
                {entries.map((entry) => <option key={entry.id} value={entry.slug}>{entry.name}</option>)}
              </select>
            </label>
          ))}
          <button className="button button-primary" type="submit">Compare choices →</button>
        </form>
      )}
      {links.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Ready-made comparisons</h2>
          {links.map(({ slug, pair: [a, b] }) => (
            <Link key={slug} href={`/compare/${slug}`} className="block border-t border-border-0 pt-4 hover:underline">
              {a.name} <span className="text-accent">vs</span> {b.name}
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}

export async function ComparisonResult({ selection }: { selection: { a?: QueryValue; b?: QueryValue } }) {
  const entries = [...(await publishedCatalog()).values()];
  const a = entries.find((entry) => entry.slug === selection.a);
  const b = entries.find((entry) => entry.slug === selection.b);
  if (!a || !b || a.id === b.id) {
    return <ComparisonBuilder initial={a?.slug} message="Choose two different published entries." />;
  }
  return <ComparisonTable pair={[a, b]} />;
}

export async function ComparisonTable({ pair }: { pair: Pair }) {
  const repo = getRepository();
  const [providers, categories, benchmarks, standings] = await Promise.all([
    repo.getProviders(),
    repo.getCategories(),
    Promise.all(pair.map((entry) => repo.getBenchmarks(entry.id))),
    repo.getStandings(),
  ]);
  const evidence = benchmarks.map((rows) => rows.filter((row) => row.sourceUrl));
  const names = [...new Set(evidence.flat().map((row) => row.name))];
  const hosting = { downloadable: "Downloadable", "cloud-only": "Cloud only", inbuilt: "Built in" };
  const dates = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
  const numbers = new Intl.NumberFormat("en");
  const columns = pair.map((entry) => {
    const provider = providers.find((item) => item.id === entry.providerId);
    return [
      entry.kind,
      categories.find((item) => item.id === entry.categoryId)?.name,
      provider?.name,
      provider && hosting[provider.hostingType],
      entry.license,
    ];
  });

  return (
    <main className="site-container space-y-6 py-10">
      <Link href="/compare" className="text-accent">← Compare another pair</Link>
      <h1 className="break-words text-3xl font-bold">{pair[0].name} vs {pair[1].name}</h1>
      {isDemoMode && <p>Demo catalog · Figures are illustrative.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {pair.map(entry => <article key={entry.id} className="min-w-0 space-y-3 rounded-2xl border border-border-1 bg-surface-1 p-5">
          <h2 className="text-xl font-semibold wrap-anywhere"><Link href={"/models/" + entry.slug}>{entry.name} ↗</Link></h2>
          <p className="text-sm text-text-1 wrap-anywhere">{entry.shortDescription}</p>
          {!isDemoMode && <ScoreSummary row={standings.get(entry.id)} />}
        </article>)}
      </div>
      <table className="w-full table-fixed text-left text-sm [&_th]:wrap-anywhere [&_td]:wrap-anywhere">
        <caption className="pb-4 text-left">Access and evidence</caption>
        <thead><tr>
          <th scope="col">Feature</th>
          {pair.map((entry) => <th key={entry.id} scope="col" className="break-words p-2"><Link className="text-accent underline" href={`/models/${entry.slug}`}>{entry.name}</Link></th>)}
        </tr></thead>
        <tbody>
          {["Kind", "Category", "Provider", "Provider access", "License"].map((label, index) => (
            <tr key={label} className="border-t border-border-0">
              <th scope="row" className="break-words">{label}</th>
              {columns.map((values, i) => <td key={pair[i].id} className="break-words p-2">{values[index] ?? "Unknown"}</td>)}
            </tr>
          ))}
          {names.map((name) => (
            <tr key={name} className="border-t border-border-0">
              <th scope="row" className="break-words">{name}</th>
              {evidence.map((rows, i) => {
                const row = rows.find((item) => item.name === name);
                return <td key={pair[i].id} className="break-words p-2">
                  {row?.sourceUrl ? <>{numbers.format(row.score)}{row.unit}<small className="block">{new URL(row.sourceUrl).hostname} · {dates.format(row.asOf)}</small></> : "Unknown"}
                </td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p>Free allowances, pricing, hardware requirements and commercial rights are unverified for this pair. Check each provider’s terms before switching.</p>
    </main>
  );
}
