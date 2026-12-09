import { Metadata } from "next";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Daily re-ranked leaderboard of free AI models and tools by Free Score.",
  alternates: {
    canonical: "/leaderboard",
  },
};

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const resolvedParams = await searchParams;
  const repo = getRepository();
  const [entities, categories, providers] = await Promise.all([
    repo.getPublishedEntities(),
    repo.getCategories(),
    repo.getProviders(),
  ]);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const providerMap = new Map(providers.map((p) => [p.id, p]));

  const selectedCategory = resolvedParams.category || "all";

  const sortedEntities = [...entities]
    .filter((e) => selectedCategory === "all" || e.categoryId === selectedCategory)
    .sort((a, b) => b.freeScore - a.freeScore);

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
              <Link href="/leaderboard" className="link text-xs font-medium text-accent" aria-current="page">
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
        <header className="mb-6">
          <nav className="text-sm text-text-1 mb-2" aria-label="Breadcrumb">
            <ol className="flex items-center gap-1">
              <li><Link href="/" className="link">Home</Link></li>
              <li aria-hidden="true" className="mx-1">/</li>
              <li aria-current="page" className="font-medium text-text-0">Leaderboard</li>
            </ol>
          </nav>
          <h1 className="text-3xl font-semibold text-text-0 tracking-tight">Leaderboard</h1>
          <p className="text-sm text-text-1 mt-0.5">
            Daily re-ranked at 12:00 UTC by Free Score. Higher is better.
          </p>
        </header>

        <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
          <Link
            href={selectedCategory === "all" ? "/leaderboard" : "/leaderboard?category=all"}
            className={`btn-link min-h-11 px-3 py-2 rounded-sm border text-sm font-semibold transition-colors ${selectedCategory === "all" ? "bg-accent text-on-accent border-accent" : "border-border-0 text-text-1 hover:bg-surface-1"}`}
            aria-current={selectedCategory === "all" ? "page" : undefined}
          >
            All Categories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/leaderboard?category=${cat.id}`}
              className={`btn-link min-h-11 px-3 py-2 rounded-sm border ${selectedCategory === cat.id ? "bg-accent text-on-accent border-accent" : "border-border-0 text-text-1 hover:bg-surface-1"} text-sm font-semibold transition-colors`}
              aria-current={selectedCategory === cat.id ? "page" : undefined}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="data-table leaderboard-table w-full min-w-0" role="table">
            <caption className="sr-only">Free AI model leaderboard ranked by Free Score</caption>
            <thead>
              <tr className="text-left">
                <th scope="col" className="py-2 px-4 w-12">Rank</th>
                <th scope="col" className="py-2 px-4">Model</th>
                <th scope="col" className="py-2 px-4 text-right w-20">Free Score</th>
                <th scope="col" className="py-2 px-4 text-right w-24">Provider</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-0">
              {sortedEntities.map((entity, index) => {
                const category = categoryMap.get(entity.categoryId);
                const provider = providerMap.get(entity.providerId);
                return (
                  <tr
                    key={entity.id}
                    className="hover:bg-surface-1 transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono-data text-text-2">
                      #{index + 1}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="model-title-line">
                        <Link href={`/models/${entity.slug}`} className="link text-sm font-medium text-text-0 hover:text-accent">
                          {entity.name}
                        </Link>
                        {category && <span className={`badge badge-category-${catClass(category.slug)}`}>{category.name}</span>}
                      </div>
                      <p className="text-sm text-text-1 truncate">{entity.shortDescription}</p>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <span className="font-mono-data font-semibold text-accent">{entity.freeScore}</span>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono-data text-text-1">
                      {provider ? provider.name : entity.providerId}
                    </td>
                  </tr>
                );
              })}
              {sortedEntities.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-text-1">
                    No published models yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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

function catClass(slug: string): string {
  switch (slug) {
    case "developer": return "dev";
    case "video": return "video";
    case "image": return "image";
    case "agents": return "agents";
    default: return "dev";
  }
}
