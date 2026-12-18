import { movementText } from "@/lib/rankings";
import { isDemoMode } from "@/lib/env";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";
import { filterCatalog, getCategoryCounts, type CatalogParams } from "@/lib/catalog";
import type { Category } from "@/lib/schemas";
import { env } from "@/lib/env";

const access = {
  "cloud-only": "Hosted",
  downloadable: "Downloadable",
  inbuilt: "Built in",
};
const field = "form-field w-full";

export async function CatalogResults({ params, category }: { params: CatalogParams; category?: Category }) {
  const repo = getRepository(typeof params.scenario === "string" ? params.scenario : undefined);
  const [entities, categories, providers, standings] = await Promise.all([
    repo.getPublishedEntities(), repo.getCategories(), repo.getProviders(), repo.getStandings(),
  ]);
  const activeProviders = new Set(entities.map(entity => entity.providerId));
  const counts = getCategoryCounts(entities, categories);
  const { rows, filters } = filterCatalog(entities, categories, providers, params, category);
  const ranked = !isDemoMode && standings.size > 0;
  const sortByRank = ranked && params.sort !== "asc" && params.sort !== "desc";
  if (sortByRank) rows.sort((a,b) => (standings.get(a.entity.id)?.rank ?? Infinity) - (standings.get(b.entity.id)?.rank ?? Infinity));
  const path = category ? "/categories/" + category.slug : "/leaderboard";
  const title = category?.name ?? "AI rankings";
  const crumbs = [["Home", "/"], ...(category ? [["Categories", "/categories"]] : []), [title, path]];
  const json = [{
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, href], index) => ({
      "@type": "ListItem", position: index + 1, name, item: new URL(href, env.NEXT_PUBLIC_SITE_URL).href,
    })),
  }, {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    itemListElement: rows.map(({ entity }, index) => ({
      "@type": "ListItem", position: index + 1, name: entity.name,
      url: new URL("/models/" + entity.slug, env.NEXT_PUBLIC_SITE_URL).href,
    })),
  }];
  return (
    <main className="site-container space-y-8 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} />
      <header className="space-y-4">
        <Link href="/categories" className="text-accent hover:underline">← All categories</Link>
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{title}</h1>
        <p className="text-text-1">{category?.description ?? (ranked ? "Daily rankings · Target refresh 12:00 UTC · Movement compares consecutive days." : "Browse by name while we verify the data behind Free Score.")}</p>
      </header>
      <form key={JSON.stringify(filters)} action={path} method="get" role="search"
        className={`grid items-end gap-3 text-sm text-text-1 sm:grid-cols-2 [&>label]:grid [&>label]:gap-1.5 ${category ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
        <label className={category ? "" : "sm:col-span-2"}>Search
          <input type="search" className={field} name="q" defaultValue={filters.q} placeholder="Task, subscription or AI model" />
        </label>
        {!category && <label>Category
          <select name="category" className={field} defaultValue={filters.category}>
            <option value="">All categories</option>
            {categories.filter(c => counts.get(c.id)).map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </label>}
        <label>Kind
          <select name="kind" className={field} defaultValue={filters.kind}>
            <option value="">Models and tools</option>
            <option value="model">Models</option>
            <option value="tool">Tools</option>
          </select>
        </label>
        <label>Provider access
          <select name="hosting" className={field} defaultValue={filters.hosting}>
            <option value="">All access types</option>
            {Object.entries(access).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label>Provider
          <select name="provider" className={field} defaultValue={filters.provider}>
            <option value="">All providers</option>
            {providers.filter(p => activeProviders.has(p.id)).map(p => <option key={p.id} value={p.slug}>{p.name}</option>)}
          </select>
        </label>
        <label>{ranked ? "Sort by" : "Sort by name"}
          <select name="sort" className={field} defaultValue={sortByRank ? "rank" : filters.sort}>
            {ranked && <option value="rank">Daily rank</option>}
            <option value="asc">A to Z</option><option value="desc">Z to A</option>
          </select>
        </label>
        <div className="flex items-end gap-4">
          <button className="button button-primary" type="submit">Apply</button>
          <Link className="button button-quiet" href={path}>Reset</Link>
        </div>
      </form>
      <section aria-labelledby="results">
        <h2 id="results" className="border-b border-border-1 pb-4 font-mono text-sm uppercase">
          {new Intl.NumberFormat("en").format(rows.length)} {rows.length === 1 ? "result" : "results"}
        </h2>
        {!rows.length && <p className="py-6">No matches yet. <Link href={path} className="text-accent underline">Clear filters</Link></p>}
        <ul>
          {rows.map(({entity, source}) => (
            <li key={entity.id} className="grid items-center gap-3 border-b border-border-0 py-5 sm:grid-cols-3">
              <div>
                <Link href={"/models/" + entity.slug} className="text-lg font-semibold hover:underline">{entity.name}</Link>
                {ranked && <RankLabel row={standings.get(entity.id)} />}
              </div>
              <p className="text-sm text-text-1">
                {entity.kind === "model" ? "Model" : "Tool"}
                {source && <> · {source.name} · {access[source.hostingType]}</>}
              </p>
              <Link href={"/compare?q=" + entity.slug} className="text-accent hover:underline sm:justify-self-end"
                aria-label={"Compare " + entity.name}>Compare →</Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

const number = new Intl.NumberFormat("en");
const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

function RankLabel({ row }: { row?: import("@/lib/rankings").Standing }) {
  if (!row?.source) return <p className="text-sm text-text-1">Awaiting first ranking</p>;
  return <div className="mt-1 text-sm">
    <strong>#{number.format(row.rank)} · Free Score {number.format(row.freeScore)}</strong>{" "}
    <span className={typeof row.movement === "number" && row.movement < 0 ? "text-warning" : "text-accent"}>{movementText(row.movement)}</span>
    <p className="text-xs text-text-1">{row.source} · {date.format(row.date)} UTC</p>
  </div>;
}
