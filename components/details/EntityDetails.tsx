import Link from "next/link";
import type { Repository } from "@/lib/repo";
import type { Entity } from "@/lib/schemas";

const hosting = { downloadable: "Downloadable", "cloud-only": "Cloud only", inbuilt: "Built in" };
const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });

export async function EntityDetails({ entity, repo }: { entity: Entity; repo: Repository }) {
  const [categories, providers, benchmarks, entries] = await Promise.all([
    repo.getCategories(), repo.getProviders(), repo.getBenchmarks(entity.id), repo.getPublishedEntities(),
  ]);
  const category = categories.find(c => c.id === entity.categoryId);
  const provider = providers.find(p => p.id === entity.providerId);
  const alternatives = entries.filter(e => e.id !== entity.id &&
    (e.categoryId === entity.categoryId || e.additionalCategoryIds?.includes(entity.categoryId)));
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
        <header className="page-intro">
          <p className="eyebrow">AI {entity.kind}</p>
          <h1 className="break-words">{entity.name}</h1>
          <Link className="site-nav-cta mt-4" href={`/compare?q=${entity.slug}`}>Compare {entity.name}</Link>
        </header>
        <section className="content-section">
          <h2>Before you switch</h2>
          <dl className="my-4 divide-y divide-border-0">
            {facts.map(([key, value]) => (
              <div key={key} className="flex flex-wrap justify-between gap-2 py-3">
                <dt className="text-text-1">{key}</dt><dd>{value ?? "Unverified"}</dd>
              </div>
            ))}
          </dl>
          <p className="text-text-1">Check the provider’s terms before using this {entity.kind} for client work.</p>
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
            <ul className="mt-4 space-y-3">
              {alternatives.map(e => <li key={e.id}><Link className="text-accent underline" href={`/models/${e.slug}`}>{e.name}</Link></li>)}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
