import { readFile } from "node:fs/promises";
import Link from "next/link";
import { discoverySchema } from "./discovery";

const number = new Intl.NumberFormat("en");
const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

async function savedDiscovery() {
  try {
    const content = await readFile(".local/ingestion/discovery.json", "utf8");
    return discoverySchema.parse(JSON.parse(content));
  } catch (error) {
    return error instanceof Error && "code" in error && error.code === "ENOENT" ? "missing" : "invalid";
  }
}

export async function DiscoveryQueue({ params }: { params: Record<string, string | string[] | undefined> }) {
  const data = await savedDiscovery();
  if (typeof data === "string") {
    return <p id="discovery" className="mt-10">{data === "missing" ? "No discovery snapshot yet." : "Cannot read the discovery snapshot."} Run <code>pnpm ingest --discover</code> to refresh.</p>;
  }
  const { providers, library } = data;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const rows = [
    ...providers.routes.map(row => ({ name: row.name, detail: row.provider + " · " + row.providerId + "/" + row.id, source: providers.source })),
    ...library.families.map(name => ({ name, detail: "ollama.com/library/" + name, source: library.source })),
  ].filter(row => [row.name, row.detail, row.source].some(text => text.toLowerCase().includes(q.toLowerCase())));
  const size = 20;
  const last = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(last, Math.max(1, Math.floor(Number(params.page)) || 1));
  const href = (page: number) => "/preview?" + new URLSearchParams({ q, page: String(page) }) + "#discovery";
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
      <form action="/preview#discovery" className="flex gap-3">
        <input className="min-w-0 flex-1 rounded-lg border border-border-1 bg-surface-1 p-3" type="search" aria-label="Search discovery queue" placeholder="Model, provider or source" name="q" defaultValue={q} />
        <button className="text-accent">Search</button>
      </form>
      <p className="my-4">{rows.length ? number.format(rows.length) + " matches" : "No matches. Try a different name."}</p>
      <ul className="divide-y divide-border-1">
        {rows.slice((current - 1) * size, current * size).map(row => (
          <li key={row.source + row.detail} className="break-words py-3">
            <strong>{row.name}</strong> · {row.source}
            <p className="break-all font-mono text-sm text-text-1">{row.detail}</p>
          </li>
        ))}
      </ul>
      {last > 1 && <nav aria-label="Discovery pages" className="mt-4 flex gap-4">
        {current > 1 && <Link className="text-accent" href={href(current - 1)}>Previous</Link>}
        Page {number.format(current)} of {number.format(last)}
        {current < last && <Link className="text-accent" href={href(current + 1)}>Next</Link>}
      </nav>}
    </section>
  );
}
