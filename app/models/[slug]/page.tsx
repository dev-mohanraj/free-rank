import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";
import { ExternalLink } from "@/components/layout/ExternalLink";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScoreChip } from "@/components/ui/score-chip";
import { RankMovement } from "@/components/ui/rank-movement";
import { FreeTierMatrix } from "@/components/ui/free-tier-matrix";
import { FreeTierRow } from "@/components/ui/free-tier-matrix";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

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
  const previousMetrics = metrics[1];
  const scoreChange =
    latestMetrics && previousMetrics
      ? latestMetrics.freeScore - previousMetrics.freeScore
      : null;

  return (
    <div className="min-h-screen bg-surface-0 text-text-0 flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/leaderboard", label: "Leaderboard" },
            { href: `/models/${slug}`, label: entity.name, current: true },
          ]}
        />

        <article className="mb-6 space-y-6">
          <header className="mb-6">
            <div className="flex items-start gap-3">
              <span className="text-xl" aria-hidden="true">📦</span>
              <div>
                <h1 className="text-lg font-semibold text-text-0">{entity.name}</h1>
                <p className="text-sm text-text-1">{entity.shortDescription}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <span className="font-mono-data font-semibold text-text-0">Free Score</span>
              <ScoreChip score={entity.freeScore} />
              <RankMovement value={scoreChange} />
              {entity.contextWindow && (
                <span
                  className="inline-flex items-center gap-1 rounded border border-border-0 bg-surface-0 px-2 py-0.5 text-[0.65rem] text-text-1 font-mono"
                >
                  {formatNumber(entity.contextWindow)} ctx
                </span>
              )}
              {entity.license && (
                <span
                  className="inline-flex items-center gap-1 rounded border border-border-0 bg-surface-0 px-2 py-0.5 text-[0.65rem] text-text-1 font-mono"
                >
                  {entity.license}
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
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
                  className="btn-link px-3 py-1.5 rounded-sm bg-brand text-on-brand text-[0.65rem] font-semibold hover:bg-brand-hover transition-colors"
                >
                  Pricing
                </ExternalLink>
              )}
            </div>
          </header>

          <section className="mb-6">
            <h2 className="text-xs font-semibold text-text-0 tracking-tight uppercase mb-3">Description</h2>
            <p className="text-sm text-text-1 leading-relaxed">{entity.description}</p>
          </section>

          <section className="mb-6">
            <h2 className="text-xs font-semibold text-text-0 tracking-tight uppercase mb-3">Free Tier Reality</h2>
            {entity.freeTierFacts.length > 0 ? (
              <FreeTierMatrix facts={entity.freeTierFacts} />
            ) : (
              <p className="text-sm text-text-1">
                No verified free-tier facts yet. Every fact carries a source URL and verification date.
              </p>
            )}
          </section>

          {benchmarks.length > 0 && (
            <section className="mb-6">
              <h2 className="text-xs font-semibold text-text-0 tracking-tight uppercase mb-3">Benchmarks</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="py-2 px-3 text-text-1">Benchmark</TableHead>
                    <TableHead className="py-2 px-3 text-right text-text-1">Score</TableHead>
                    <TableHead className="py-2 px-3 text-right text-text-1">Unit</TableHead>
                    <TableHead className="py-2 px-3 text-right text-text-1">As of</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {benchmarks.map((b) => (
                    <TableRow key={`${b.entityId}-${b.name}`}>
                      <TableCell className="py-2 px-3 text-text-0">{b.name}</TableCell>
                      <TableCell className="py-2 px-3 text-right font-mono-data">
                        {b.score}
                      </TableCell>
                      <TableCell className="py-2 px-3 text-right text-text-1">{b.unit}</TableCell>
                      <TableCell className="py-2 px-3 text-right text-text-1">
                        {formatDate(b.asOf)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
          )}

          {metrics.length > 0 && (
            <section className="mb-6">
              <h2 className="text-xs font-semibold text-text-0 tracking-tight uppercase mb-3">Free Score History</h2>
              <div className="h-48 bg-surface-1 border border-border-0 rounded-sm relative overflow-hidden">
                <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
                  <polyline
                    points={metrics
                      .slice()
                      .reverse()
                      .map((m, i) => {
                        const x = (i / Math.max(metrics.length - 1, 1)) * 100;
                        const y = 100 - (m.freeScore / 100) * 100;
                        return `${x} ${y}`;
                      })
                      .join(" ")}
                    fill="none"
                    stroke="var(--brand)"
                    strokeWidth="1.5"
                  />
                </svg>
                <div className="absolute bottom-2 right-2 text-[0.6rem] text-text-2 px-2 py-1 bg-surface-0/80 rounded">
                  Latest: {latestMetrics?.freeScore ?? entity.freeScore} ({formatDate(latestMetrics?.date)})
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

        <aside className="space-y-6">
          <div className="bg-surface-1 border border-border-0 rounded-sm p-4 sticky top-24">
            <h3 className="text-xs font-semibold text-text-0 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {entity.website && (
                <ExternalLink
                  href={entity.website}
                  offers={offers}
                  className="btn-link w-full px-3 py-2 rounded-sm bg-brand text-on-brand text-[0.65rem] font-semibold text-center hover:bg-brand-hover transition-colors"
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
              <h3 className="text-xs font-semibold text-text-0 mb-3">Free vs Paid</h3>
              <table className="w-full text-[0.6rem]">
                <thead>
                  <tr className="text-left">
                    <th className="py-2 px-3 text-text-1">Tier</th>
                    <th className="py-2 px-3 text-right text-text-1">Price</th>
                  </tr>
                </thead>
                <TableBody>
                  {paidTiers.map((tier) => (
                    <TableRow key={tier.id}>
                      <TableCell className="py-2 px-3 text-text-0">{tier.name}</TableCell>
                      <TableCell className="py-2 px-3 text-right font-mono-data text-text-1">
                        ${tier.priceMonthly?.toFixed(0) ?? "—"}/mo
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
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
      </main>

      <SiteFooter />
    </div>
  );
}
