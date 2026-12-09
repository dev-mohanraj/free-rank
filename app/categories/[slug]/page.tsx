import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScoreChip } from "@/components/ui/score-chip";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const repo = getRepository();
  const categories = await repo.getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const repo = getRepository();
  const category = await repo.getCategoryBySlug(slug);
  if (!category) return { title: "Category Not Found" };

  return {
    title: `${category.name} — FreeRank`,
    description: category.description || `Browse ${category.name} on FreeRank`,
    alternates: {
      canonical: `/categories/${slug}`,
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const repo = getRepository();

  const [category, entities] = await Promise.all([
    repo.getCategoryBySlug(slug),
    repo.getEntitiesByCategory(slug),
  ]);

  if (!category) notFound();

  const sortedEntities = [...entities].sort((a, b) => b.freeScore - a.freeScore);

  return (
    <div className="min-h-screen bg-surface-0 text-text-0 flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/leaderboard", label: "Leaderboard" },
            { href: `/categories/${slug}`, label: category.name, current: true },
          ]}
        />
        <div className="page-header flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-semibold text-text-0 tracking-tight">{category.name}</h1>
            {category.description && (
              <p className="text-base text-text-1 mt-2">{category.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/leaderboard" className="btn-link px-3 py-1.5 rounded-sm border border-border-0 text-text-0 text-xs font-medium hover:bg-surface-1 transition-colors">
              ← Back to Leaderboard
            </Link>
          </div>
        </div>

        {sortedEntities.length === 0 ? (
          <div className="bg-surface-1 border border-border-0 rounded-sm p-8 text-center">
            <p className="text-sm text-text-1 mb-3">No models in this category yet.</p>
            <Link href="/leaderboard" className="link text-xs">View all models →</Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xs font-semibold text-text-0">
                  {sortedEntities.length} model{sortedEntities.length !== 1 ? "s" : ""}
                </h2>
                <p className="text-sm text-text-1 mt-1">Sorted by Free Score (highest first)</p>
              </div>
              <span className="text-sm text-text-1">Free Score</span>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Rank</TableHead>
                    <TableHead>Model</TableHead>
                    <TableHead className="text-right w-20">Free Score</TableHead>
                    <TableHead className="text-right w-16">Stars</TableHead>
                    <TableHead className="text-right w-24">Downloads</TableHead>
                    <TableHead className="text-right w-24">Usage</TableHead>
                    <TableHead className="text-right w-32">License</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedEntities.map((entity, index) => (
                    <TableRow
                      key={entity.id}
                      className="hover:bg-surface-1 transition-colors"
                    >
                      <TableCell className="py-2.5 px-4 font-mono-data text-text-2">
                        #{index + 1}
                      </TableCell>
                      <TableCell className="py-2.5 px-4">
                        <Link
                          href={`/models/${entity.slug}`}
                          className="link text-sm font-medium text-text-0 hover:text-brand block"
                        >
                          {entity.name}
                        </Link>
                        <p className="text-xs text-text-1 truncate">{entity.shortDescription}</p>
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-right">
                        <ScoreChip score={entity.freeScore} />
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-right font-mono-data text-text-1">
                        {entity.starRating > 0 ? entity.starRating.toFixed(1) : "—"}
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-right font-mono-data text-text-1">
                        {entity.downloads > 0 ? entity.downloads.toLocaleString() : "—"}
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-right font-mono-data text-text-1">
                        {entity.globalUsage > 0 ? entity.globalUsage.toLocaleString() : "—"}
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-sm text-text-1">
                        {entity.license || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
