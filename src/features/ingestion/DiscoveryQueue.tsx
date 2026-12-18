import { leads, savedDiscovery } from "./leads";
import type { DeskItem } from "@/db/publication";
import Link from "next/link";
import models from "@/data/reviewed-models.json";
import { duplicateHints } from "./discovery";

const number = new Intl.NumberFormat("en");
const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export async function DiscoveryQueue({ params, admin = false, canDraft = false, entries = [] }: { entries?: DeskItem[]; admin?: boolean; canDraft?: boolean; params: Record<string, string | string[] | undefined> }) {
  const data = await savedDiscovery(admin);
  if (typeof data === "string") {
    return <p id="discovery" className="mt-10">{data === "missing" ? "No discovery snapshot yet." : "Cannot read the discovery snapshot."} Run <code>pnpm ingest --discover</code> to refresh.</p>;
  }
  const { providers, library } = data;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const hints = duplicateHints(data, models.map(model => model.route));
  const duplicates = params.duplicates === "1";
  const known = new Map<string, DeskItem>();
  for (const entry of entries) {
    if (entry.discovery) known.set(entry.discovery.route, entry);
    if (entry.website.startsWith("https://openrouter.ai/")) {
      known.set("models.dev/openrouter/" + entry.website.slice("https://openrouter.ai/".length), entry);
    }
    if (entry.website.startsWith("https://ollama.com/library/")) known.set(entry.website.slice(8), entry);
  }
  const rows = leads(data).filter(row => !duplicates || hints.has(row.key)).filter(row => [row.name, row.detail, row.source].some(text => text.toLowerCase().includes(q.toLowerCase())));
  const size = 20;
  const last = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(last, Math.max(1, Math.floor(Number(params.page)) || 1));
  const path = admin ? "/admin" : "/preview";
  const href = (page: number) => path + "?" + (admin ? "view=discovery&" : "") + new URLSearchParams({ q, duplicates: duplicates ? "1" : "0", page: String(page) }) + "#discovery";
  return (
    <section id="discovery" className="mt-12 scroll-mt-24 border-t border-border-1 pt-8">
      <h2 className="text-2xl font-bold">Discovery queue</h2>
      <p className="mt-2 text-text-1">These leads may overlap. Check subscriptions, quotas, local downloads and license terms before approval.</p>
      <div className="my-5 grid gap-4 sm:grid-cols-2">
        {[providers, library].map(feed => (
          <div key={feed.source} className="rounded-xl border border-border-1 p-4">
            <h3 className="font-bold">{feed.source}</h3>
            <p>{"routes" in feed ? number.format(feed.routes.length) + " routes with zero listed costs" : number.format(feed.families.length) + " families, including cloud listings"}</p>
            <p className="text-sm text-text-1">{date.format(new Date(feed.asOf))} UTC · {feed.sourceUrl.slice(8)}</p>
          </div>
        ))}
      </div>
      <form action={path + "#discovery"} className="flex flex-wrap items-center gap-3">
        {admin && <input type="hidden" name="view" value="discovery" />}
        <label className="flex items-center gap-2"><input type="checkbox" name="duplicates" value="1" defaultChecked={duplicates} />Possible duplicates only</label>
        <input className="min-w-0 flex-1 rounded-lg border border-border-1 bg-surface-1 p-3" type="search" aria-label="Search discovery queue" placeholder="Model, provider or source" name="q" defaultValue={q} />
        <button className="text-accent">Search</button>
      </form>
      <p className="my-4">{rows.length ? number.format(rows.length) + " matches" : "No matches. Try a different name."}</p>
      <ul className="divide-y divide-border-1">
        {rows.slice((current - 1) * size, current * size).map(row => {
          const existing = known.get(row.evidence.route);
          return (
          <li key={row.source + row.detail} className="break-words py-3">
            {existing ? <Link className="float-right ml-2 text-accent" href={{ pathname: "/admin", query: { view: "all", q: existing.slug } }}>
              {existing.state} · View →
            </Link> : canDraft && <Link className="float-right ml-2 text-accent" prefetch={false}
              href={{ pathname: "/admin", query: { view: "new", lead: row.id } }}>Draft →</Link>}
            <strong>{row.name}</strong> · {row.source}
            <p className="break-all font-mono text-sm text-text-1">{row.detail}</p>
            {hints.has(row.key) && <details className="mt-2 text-sm text-warning">
              <summary>Possible duplicate · compare identities</summary>
              {hints.get(row.key)?.map(match => <p className="break-all" key={match}>{match}</p>)}
            </details>}
          </li>
        );})}
      </ul>
      {last > 1 && <nav aria-label="Discovery pages" className="mt-4 flex gap-4">
        {current > 1 && <Link className="text-accent" href={href(current - 1)}>Previous</Link>}
        Page {number.format(current)} of {number.format(last)}
        {current < last && <Link className="text-accent" href={href(current + 1)}>Next</Link>}
      </nav>}
    </section>
  );
}
