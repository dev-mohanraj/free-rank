import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";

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
        <div className="page-header flex items-center justify-between mb-6">
          <div>
            <nav className="text-sm text-text-1 mb-2" aria-label="Breadcrumb">
              <ol className="flex items-center gap-1">
                <li><Link href="/" className="link">Home</Link></li>
                <li aria-hidden="true" className="mx-1">/</li>
                <li><Link href="/leaderboard" className="link">Leaderboard</Link></li>
                <li aria-hidden="true" className="mx-1">/</li>
                <li aria-current="page" className="font-medium text-text-0 truncate max-w-[200px]">{category.name}</li>
              </ol>
            </nav>
            <h1 className="text-3xl font-semibold text-text-0 tracking-tight">{category.name}</h1>
            <p className="text-base text-text-1 mt-2">{category.description}</p>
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
              <table className="data-table category-table w-full min-w-0" role="table">
                <caption className="sr-only">{category.name} models ranked by Free Score</caption>
                <thead>
                  <tr className="text-left">
                    <th scope="col" className="py-2 px-4 w-12">Rank</th>
                    <th scope="col" className="py-2 px-4">Model</th>
                    <th scope="col" className="py-2 px-4 text-right w-20">Free Score</th>
                    <th scope="col" className="py-2 px-4 text-right w-16">Stars</th>
                    <th scope="col" className="py-2 px-4 text-right w-24">Downloads</th>
                    <th scope="col" className="py-2 px-4 text-right w-24">Usage</th>
                    <th scope="col" className="py-2 px-4 text-right w-32">License</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-0">
                  {sortedEntities.map((entity, index) => (
                    <tr
                      key={entity.id}
                      className="hover:bg-surface-1 transition-colors"
                    >
                      <td className="py-2.5 px-4 font-mono-data text-text-2">
                        #{index + 1}
                      </td>
                      <td className="py-2.5 px-4">
                        <Link
                          href={`/models/${entity.slug}`}
                          className="link text-sm font-medium text-text-0 hover:text-accent block"
                        >
                          {entity.name}
                        </Link>
                        <p className="text-xs text-text-1 truncate">{entity.shortDescription}</p>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <span className="font-mono-data font-semibold text-accent">{entity.freeScore}</span>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-data text-text-1">
                        {entity.starRating > 0 ? entity.starRating.toFixed(1) : "—"}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-data text-text-1">
                        {entity.downloads > 0 ? entity.downloads.toLocaleString() : "—"}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-data text-text-1">
                        {entity.globalUsage > 0 ? entity.globalUsage.toLocaleString() : "—"}
                      </td>
                      <td className="py-2.5 px-4 text-sm text-text-1">
                        {entity.license || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      <footer className="bg-surface-1 border-t border-border-0 py-4" role="contentinfo">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-text-2">
          <p>© 2026 Mohanraj Venkatachalam. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
