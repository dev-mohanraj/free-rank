import { Metadata } from "next";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScoreChip } from "@/components/ui/score-chip";
import { RankMovement } from "@/components/ui/rank-movement";
import { NAV_CATEGORIES } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Daily re-ranked leaderboard of free AI models and tools by Free Score.",
  alternates: {
    canonical: "/leaderboard",
  },
};

export const dynamic = "force-dynamic";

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
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/leaderboard", label: "Leaderboard", current: true },
          ]}
        />
        <header className="mb-6">
          <h1 className="text-3xl font-semibold text-text-0 tracking-tight">Leaderboard</h1>
          <p className="text-sm text-text-1 mt-0.5">
            Daily re-ranked at 12:00 UTC by Free Score. Higher is better.
          </p>
        </header>

        <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
          <Link
            href={selectedCategory === "all" ? "/leaderboard" : "/leaderboard?category=all"}
            className={`btn-link min-h-11 px-3 py-2 rounded-sm border text-sm font-semibold transition-colors ${selectedCategory === "all" ? "bg-brand text-on-brand border-brand" : "border-border-0 text-text-1 hover:bg-surface-1"}`}
            aria-current={selectedCategory === "all" ? "page" : undefined}
          >
            All Categories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/leaderboard?category=${cat.id}`}
              className={`btn-link min-h-11 px-3 py-2 rounded-sm border ${selectedCategory === cat.id ? "bg-brand text-on-brand border-brand" : "border-border-0 text-text-1 hover:bg-surface-1"} text-sm font-semibold transition-colors`}
              aria-current={selectedCategory === cat.id ? "page" : undefined}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Rank</TableHead>
                <TableHead>Model</TableHead>
                <TableHead className="text-right w-20">Free Score</TableHead>
                <TableHead className="text-right w-24">Provider</TableHead>
                <TableHead className="text-right w-20">7d</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedEntities.map((entity, index) => {
                const category = categoryMap.get(entity.categoryId);
                const provider = providerMap.get(entity.providerId);
                return (
                  <TableRow key={entity.id} className="hover:bg-surface-1 transition-colors">
                    <TableCell className="font-mono-data text-text-2">
                      #{index + 1}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/models/${entity.slug}`}
                          className="link text-sm font-medium text-text-0 hover:text-brand"
                        >
                          {entity.name}
                        </Link>
                        {category && (
                          <span
                            className="badge badge-category-xs border border-border-0 bg-surface-0 text-[0.6rem] text-text-1 uppercase tracking-tighter"
                          >
                            {category.name}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-text-1 truncate">{entity.shortDescription}</p>
                    </TableCell>
                    <TableCell className="text-right">
                      <ScoreChip score={entity.freeScore} />
                    </TableCell>
                    <TableCell className="text-right font-mono-data text-text-1">
                      {provider ? provider.name : entity.providerId}
                    </TableCell>
                    <TableCell className="text-right">
                      <RankMovement />
                    </TableCell>
                  </TableRow>
                );
              })}
              {sortedEntities.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-text-1">
                    No published models yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
