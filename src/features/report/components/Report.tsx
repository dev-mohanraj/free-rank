import Link from "next/link";
import { isDemoMode, env } from "@/lib/env";
import { getReport } from "../queries";

const number = new Intl.NumberFormat("en");
const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 });
const access = [
  ["cloud-only", "Cloud only"], ["downloadable", "Downloadable"],
  ["inbuilt", "Built in"], ["unknown", "Unknown provider access"],
] as const;

export async function Report({ scenario }: { scenario?: string }) {
  const { total, kinds, categories, hosting } = await getReport(scenario);
  const schema = {
    "@context": "https://schema.org", "@type": "ItemList", name: "FreeRank catalog by category",
    itemListElement: categories.map(({ slug, name }, index) => ({
      "@type": "ListItem", position: index + 1, name,
      url: new URL("/categories/" + slug, env.NEXT_PUBLIC_SITE_URL).href,
    })),
  };
  return (
    <main className="site-container space-y-12 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className="grid items-center gap-8 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <p className="eyebrow">{isDemoMode ? "Demo report · FreeRank sample catalog" : "FreeRank catalog report"}</p>
          <h1 className="text-5xl font-bold tracking-tighter sm:text-7xl">The state of <span className="text-accent">free AI</span></h1>
          <p className="max-w-prose text-lg text-text-1">What can you run yourself? What needs a hosted service? Explore the entries in our directory. These counts describe catalog coverage, not market share.</p>
        </div>
        <svg className="hidden w-full text-accent lg:block" viewBox="0 0 320 200" aria-hidden="true" fill="none" stroke="currentColor">
          {Array.from({ length: 19 }, (_, i) => <ellipse key={i} cx="160" cy="100" rx="132" ry="42" transform={`rotate(${i * 4 - 36} 160 100)`} />)}
        </svg>
      </header>
      {!total ? <p>No published entries yet. <Link href="/categories" className="underline">Browse categories</Link></p> : <>
        <section className="grid gap-6 border-y border-border-1 py-8 sm:grid-cols-3" aria-label="Catalog coverage">
          {[[total, "Distinct entries"], [kinds.model, "Models"], [kinds.tool, "Tools"]].map(([value, label]) => (
            <div key={label}><strong className="block font-mono text-5xl text-accent">{number.format(Number(value))}</strong>{label}</div>
          ))}
        </section>
        <div className="grid gap-12 lg:grid-cols-2">
          <section className="space-y-5">
            <h2 className="text-2xl font-bold">01 / What can you make?</h2>
            <p className="text-text-1">Each category counts distinct entries. One entry can serve several tasks.</p>
            {categories.map(({ name, slug, count }) => (
              <Link key={slug} href={"/categories/" + slug} className="block space-y-2 hover:underline">
                <span className="flex justify-between gap-3"><span>{name} ↗</span><span>{number.format(count)} of {number.format(total)}</span></span>
                <span aria-hidden="true" className="block rounded-full bg-surface-2">
                  <span className="block h-2 rounded-full bg-accent" style={{ width: count / total * 100 + "%" }} />
                </span>
              </Link>
            ))}
          </section>
          <section className="space-y-5">
            <h2 className="text-2xl font-bold">02 / Where does it run?</h2>
            <p className="text-text-1">Access reflects the listed provider. Other providers may offer the same model differently.</p>
            <table className="w-full text-left">
              <caption className="sr-only">Provider access across {number.format(total)} entries</caption>
              <thead><tr><th>Access</th><th>Entries</th><th>Share</th></tr></thead>
              <tbody>{access.map(([key, label]) => (
                <tr className="border-b border-border-1" key={key}>
                  <th className="py-3 font-normal" scope="row">{key !== "unknown" && hosting[key] ?
                    <Link href={"/leaderboard?hosting=" + key} className="text-accent underline">{label}</Link> : label}</th>
                  <td>{number.format(hosting[key])}</td><td>{percent.format(hosting[key] / total)}</td>
                </tr>
              ))}</tbody>
            </table>
          </section>
        </div>
        <section className="space-y-4 border-t border-border-1 pt-8">
          <h2 className="text-2xl font-bold">03 / Can you use it for client work?</h2>
          <p className="max-w-prose text-text-1">Free allowances and commercial rights remain unverified for all {number.format(total)} entries in this report. A download or a license name alone cannot confirm permission.</p>
          <p className="text-sm text-text-1">Source: {isDemoMode ? "FreeRank demo fixtures" : "FreeRank catalog"} · Published entries, categories and provider records.</p>
        </section>
      </>}
      <Link className="inline-block text-accent underline" href="/methodology">How Free Score works →</Link>
    </main>
  );
}
