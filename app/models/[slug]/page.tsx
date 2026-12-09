import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";
import { ExternalLink } from "@/components/layout/ExternalLink";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const repo = getRepository();
  const entities = await repo.getPublishedEntities();
  return entities.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const repo = getRepository();
  const entity = await repo.getEntityBySlug(slug);
  if (!entity) return { title: "Model Not Found" };

  return {
    title: `${entity.name} — FreeRank`,
    description: entity.shortDescription || entity.description.slice(0, 160),
    alternates: {
      canonical: `/models/${slug}`,
    },
    openGraph: {
      title: entity.name,
      description: entity.shortDescription || entity.description.slice(0, 160),
      type: "website",
    },
  };
}

function formatNumber(num: number): string {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toString();
}

function formatDate(date: Date | string | undefined): string {
  if (!date) return "—";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function MovementBadge({ change }: { change: number | null }) {
  if (change === null || change === 0) return <span className="text-text-2">—</span>;
  if (change > 0) return <span className="text-success font-mono-data">▲ +{change}</span>;
  return <span className="text-danger font-mono-data">▼ {change}</span>;
}

export default async function ModelPage({ params }: Props) {
  const { slug } = await params;
  const repo = getRepository();

  const [entity, metrics, benchmarks, paidTiers, providers, offers] = await Promise.all([
    repo.getEntityBySlug(slug),
    repo.getMetricsDaily(slug, 90),
    repo.getBenchmarks(slug),
    repo.getPaidTiers(slug),
    repo.getProviders(),
    repo.getOffers(),
  ]);

  if (!entity) notFound();

  const providerMap = new Map(providers.map((p) => [p.id, p]));
  const latestMetrics = metrics[0];
  const scoreHistory = metrics.slice().reverse(); // oldest first for chart

  return (
    <div className="min-h-screen bg-surface-0 text-text-0 flex flex-col">
      <header className="hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between h-16" aria-label="Main navigation">
            <Link href="/" className="link text-sm font-semibold text-text-0 tracking-tight" aria-label="FreeRank Home">
              FreeRank
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/categories/developer" className="link text-xs font-medium text-text-1 hover:text-accent transition-colors">
                Developer
              </Link>
              <Link href="/categories/video" className="link text-xs font-medium text-text-1 hover:text-accent transition-colors">
                Video
              </Link>
              <Link href="/categories/image" className="link text-xs font-medium text-text-1 hover:text-accent transition-colors">
                Image
              </Link>
              <Link href="/categories/agents" className="link text-xs font-medium text-text-1 hover:text-accent transition-colors">
                Agents
              </Link>
              <Link href="/leaderboard" className="link text-xs font-medium text-text-1 hover:text-accent transition-colors">
                Leaderboard
              </Link>
              <Link
                href="/calculator"
                className="btn-link px-3 py-1.5 rounded-sm bg-accent text-on-accent text-xs font-semibold hover:bg-accent-dim transition-colors"
              >
                Savings Calculator
              </Link>
            </div>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <nav className="text-xs text-text-1 mb-6" aria-label="Breadcrumb">
          <ol className="flex items-center gap-1 flex-wrap">
            <li><Link href="/" className="link">Home</Link></li>
            <li aria-hidden="true" className="mx-1">/</li>
            <li><Link href="/leaderboard" className="link">Leaderboard</Link></li>
            <li aria-hidden="true" className="mx-1">/</li>
            <li aria-current="page" className="font-medium text-text-0 truncate max-w-[220px]">{entity.name}</li>
          </ol>
        </nav>

        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <article>
              <header className="mb-6">
                <div className="flex items-start gap-3">
                  <span className="text-xl" aria-hidden="true">📦</span>
                  <div>
                    <h1 className="text-lg font-semibold text-text-0">{entity.name}</h1>
                    <p className="text-[0.65rem] text-text-1">{entity.shortDescription}</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="font-mono-data font-semibold text-text-0">Free Score</span>
                  <span className="font-mono-data font-bold text-accent">{entity.freeScore}</span>
                  <span className="text-[0.65rem] text-text-2">/ 100</span>
                  {entity.starRating > 0 && (
                    <span className="px-2 py-0.5 rounded-sm border border-border-0 text-[0.65rem] text-text-1">
                      {entity.starRating.toFixed(1)} ★
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-sm border border-border-0 text-[0.65rem] text-text-1">
                    {entity.contextWindow ? formatNumber(entity.contextWindow) + " ctx" : "—"}
                  </span>
                  <span className="px-2 py-0.5 rounded-sm border border-border-0 text-[0.65rem] text-text-1">
                    {entity.license || "—"}
                  </span>
                </div>

                <div className="mt-4 flex gap-3">
                  {entity.website && (
                    <ExternalLink
                      href={entity.website}
                      offers={offers}
                      className="btn-link px-3 py-1.5 rounded-sm border border-border-0 text-[0.65rem] font-medium text-text-0 hover:bg-surface-1 transition-colors"
                    >
                      Website
                    </ExternalLink>
                  )}
                  {entity.docsUrl && (
                    <ExternalLink
                      href={entity.docsUrl}
                      offers={offers}
                      className="btn-link px-3 py-1.5 rounded-sm border border-border-0 text-[0.65rem] font-medium text-text-0 hover:bg-surface-1 transition-colors"
                    >
                      Documentation
                    </ExternalLink>
                  )}
                  {entity.repoUrl && (
                    <ExternalLink
                      href={entity.repoUrl}
                      offers={offers}
                      className="btn-link px-3 py-1.5 rounded-sm border border-border-0 text-[0.65rem] font-medium text-text-0 hover:bg-surface-1 transition-colors"
                    >
                      Repository
                    </ExternalLink>
                  )}
                  {entity.pricingUrl && (
                    <ExternalLink
                      href={entity.pricingUrl}
                      offers={offers}
                      className="btn-link px-3 py-1.5 rounded-sm bg-accent text-on-accent text-[0.65rem] font-semibold hover:bg-accent-dim transition-colors"
                    >
                      Pricing
                    </ExternalLink>
                  )}
                </div>
              </header>

              <section className="mb-6">
                <h2 className="text-[0.65rem] font-semibold text-text-0 tracking-tight uppercase mb-3">Description</h2>
                <p className="text-[0.75rem] text-text-1 leading-relaxed">{entity.description}</p>
              </section>

              <section className="mb-6">
                <h2 className="text-[0.65rem] font-semibold text-text-0 tracking-tight uppercase mb-3">Free Tier Reality</h2>
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[0.65rem]">
                  <div>
                    <dt className="text-text-2">Commercial</dt>
                    <dd className="text-text-0">
                      {entity.license?.includes("Apache") || entity.license?.includes("MIT") ? "✓ Yes" : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-text-2">No Watermark</dt>
                    <dd className="text-text-0">—</dd>
                  </div>
                  <div>
                    <dt className="text-text-2">Local / Self-Host</dt>
                    <dd className="text-text-0">
                      {providerMap.get(entity.providerId)?.slug === "huggingface" || providerMap.get(entity.providerId)?.slug === "stability-ai" ? "✓ Yes" : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-text-2">API Access</dt>
                    <dd className="text-text-0">
                      {providerMap.get(entity.providerId)?.slug === "openrouter" ? "✓ Free tier" : "—"}
                    </dd>
                  </div>
                </dl>
              </section>

              {benchmarks.length > 0 && (
                <section className="mb-6">
                  <h2 className="text-[0.65rem] font-semibold text-text-0 tracking-tight uppercase mb-3">Benchmarks</h2>
                  <table className="w-full text-[0.65rem]">
                    <thead>
                      <tr className="text-left">
                        <th scope="col" className="py-2 px-3 text-text-1">Benchmark</th>
                        <th scope="col" className="py-2 px-3 text-right text-text-1">Score</th>
                        <th scope="col" className="py-2 px-3 text-right text-text-1">Unit</th>
                        <th scope="col" className="py-2 px-3 text-right text-text-1">As of</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-0">
                      {benchmarks.map((b) => (
                        <tr key={`${b.entityId}-${b.name}`}>
                          <td className="py-2 px-3 text-text-0">{b.name}</td>
                          <td className="py-2 px-3 text-right font-mono-data">{b.score}</td>
                          <td className="py-2 px-3 text-right text-text-1">{b.unit}</td>
                          <td className="py-2 px-3 text-right text-text-1">{formatDate(b.asOf)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              )}

              {metrics.length > 1 && (
                <section className="mb-6">
                  <h2 className="text-[0.65rem] font-semibold text-text-0 tracking-tight uppercase mb-3">Free Score History</h2>
                  <div className="h-48 bg-surface-1 border border-border-0 rounded-sm relative overflow-hidden">
                    <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
                      <polyline
                        points={scoreHistory
                          .map((m, i) => {
                            const x = (i / Math.max(scoreHistory.length - 1, 1)) * 100;
                            const y = 100 - (m.freeScore / 100) * 100;
                            return `${x} ${y}`;
                          })
                          .join(" ")}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="1.5"
                      />
                    </svg>
                    <div className="absolute bottom-2 right-2 text-[0.6rem] text-text-2 px-2 py-1 bg-surface-0/80 rounded">
                      Latest: {latestMetrics?.freeScore || entity.freeScore} ({formatDate(latestMetrics?.date || new Date())})
                    </div>
                  </div>
                </section>
              )}

              <section className="pt-4 border-t border-border-0">
                <p className="text-xs text-text-1">
                  <span className="font-mono-data">Score calculated:</span>{" "}
                  {formatDate(latestMetrics?.date)}&nbsp;•&nbsp;
                  <span className="font-mono-data">Free tier verified:</span>{" "}
                  {formatDate(entity.updatedAt)}&nbsp;•&nbsp;
                  <span className="font-mono-data">Provider synced:</span>{" "}
                  {formatDate(providerMap.get(entity.providerId)?.updatedAt)}
                </p>
                <p className="text-xs text-text-2 mt-1">
                  <span className="font-mono-data">—</span> = unknown / not applicable / not verified. Every fact carries a source URL and verification date.
                </p>
              </section>
            </article>
          </div>

          <aside className="space-y-6">
            <div className="bg-surface-1 border border-border-0 rounded-sm p-4 sticky top-24">
              <h3 className="text-[0.65rem] font-semibold text-text-0 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                {entity.website && (
                  <ExternalLink
                    href={entity.website}
                    offers={offers}
                    className="btn-link w-full px-3 py-2 rounded-sm bg-accent text-on-accent text-[0.65rem] font-semibold text-center hover:bg-accent-dim transition-colors"
                  >
                    Visit Website
                  </ExternalLink>
                )}
                {entity.pricingUrl && (
                  <ExternalLink
                    href={entity.pricingUrl}
                    offers={offers}
                    className="btn-link w-full px-3 py-2 rounded-sm border border-border-0 text-[0.65rem] font-semibold text-text-0 hover:bg-surface-2 transition-colors text-center"
                  >
                    View Pricing
                  </ExternalLink>
                )}
                <Link
                  href={`/compare?q=${entity.slug}`}
                  className="btn-link w-full px-3 py-2 rounded-sm border border-border-0 text-[0.65rem] font-semibold text-text-0 hover:bg-surface-2 transition-colors text-center"
                >
                  Compare Alternatives
                </Link>
              </div>
            </div>

            {paidTiers.length > 0 && (
              <div className="bg-surface-1 border border-border-0 rounded-sm p-4">
                <h3 className="text-[0.65rem] font-semibold text-text-0 mb-3">Free vs Paid</h3>
                <table className="w-full text-[0.6rem]">
                  <thead>
                    <tr className="text-left">
                      <th className="py-2 px-3 text-text-1">Tier</th>
                      <th className="py-2 px-3 text-right text-text-1">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-0">
                    {paidTiers.map((tier) => (
                      <tr key={tier.id}>
                        <td className="py-2 px-3 text-text-0">{tier.name}</td>
                        <td className="py-2 px-3 text-right font-mono-data">
                          ${tier.priceMonthly?.toFixed(0) || "—"}/mo
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-3">
                  <p className="text-[0.6rem] text-text-1">
                    {paidTiers[0].features.slice(0, 3).map((f, i) => (
                      <span key={i} className="text-[0.6rem]">{f}</span>
                    ))}
                  </p>
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>

      <footer className="bg-surface-1 border-t border-border-0 py-4" role="contentinfo">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-text-2">
          <p>© 2026 Mohanraj Venkatachalam. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
