import { Metadata } from "next";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";

export const metadata: Metadata = {
  title: "Compare Models",
  description: "Compare free AI models side by side. Free vs free, free vs paid, paid vs free alternative.",
  alternates: {
    canonical: "/compare",
  },
};

export default async function ComparePage() {
  const repo = getRepository();
  const [entities, comparisonPages] = await Promise.all([
    repo.getPublishedEntities(),
    repo.getComparisonPages(),
  ]);

  const sortedEntities = [...entities].sort((a, b) => b.freeScore - a.freeScore);
  const entityById = new Map(entities.map((e) => [e.id, e]));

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
        <div className="flex items-center justify-between mb-6">
          <div>
            <nav className="text-sm text-text-1 mb-2" aria-label="Breadcrumb">
              <ol className="flex items-center gap-1">
                <li><Link href="/" className="link">Home</Link></li>
                <li aria-hidden="true" className="mx-1">/</li>
                <li aria-current="page" className="font-medium text-text-0">Compare</li>
              </ol>
            </nav>
            <h1 className="text-3xl font-semibold text-text-0 tracking-tight">Compare models</h1>
            <p className="text-base text-text-1 mt-2">
              Side-by-side comparisons: free vs free, free vs paid, paid vs free alternative.
              Missing data shown as —, never zero.
            </p>
          </div>
        </div>

        <section className="mb-8" aria-labelledby="compare-builder-heading">
          <h2 id="compare-builder-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-4">
            Build a Comparison
          </h2>
          <form className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl" action="/compare/result" method="GET">
            <div>
              <label htmlFor="model-a" className="text-[0.65rem] font-semibold text-text-0 mb-1 block">
                Model A
              </label>
              <select
                id="model-a"
                name="a"
                required
                className="w-full px-3 py-2 rounded-sm border border-border-0 bg-surface-0 text-text-0 text-xs focus:outline-none focus:ring-1 focus:ring-accent"
              >
                <option value="">Select a model…</option>
                {sortedEntities.map((e) => (
                  <option key={e.id} value={e.slug}>
                    {e.name} ({e.freeScore})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="model-b" className="text-[0.65rem] font-semibold text-text-0 mb-1 block">
                Model B
              </label>
              <select
                id="model-b"
                name="b"
                required
                className="w-full px-3 py-2 rounded-sm border border-border-0 bg-surface-0 text-text-0 text-xs focus:outline-none focus:ring-1 focus:ring-accent"
              >
                <option value="">Select a model…</option>
                {sortedEntities.map((e) => (
                  <option key={e.id} value={e.slug}>
                    {e.name} ({e.freeScore})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="btn-link px-4 py-2 rounded-sm bg-accent text-on-accent text-xs font-semibold hover:bg-accent-dim transition-colors"
              >
                Compare
              </button>
            </div>
          </form>
        </section>

        <section className="mb-8" aria-labelledby="curated-heading">
          <h2 id="curated-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-4">
            Curated Comparisons
          </h2>
          {comparisonPages.length === 0 ? (
            <p className="text-[0.65rem] text-text-1">No curated comparisons yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {comparisonPages.map((cp) => {
                const entityA = entityById.get(cp.entityAId);
                const entityB = entityById.get(cp.entityBId);
                const displayTitle = entityA && entityB
                  ? `${entityA.name} vs ${entityB.name}`
                  : cp.slug.replace(/-/g, " vs ").replace(/\b\w/g, (c) => c.toUpperCase());
                return (
                  <article key={cp.id} className="bg-surface-1 border border-border-0 rounded-sm p-4">
                    <h3 className="text-xs font-semibold text-text-0 mb-2">
                      <Link
                        href={`/compare/${cp.slug}`}
                        className="link hover:text-accent transition-colors"
                      >
                        {displayTitle}
                      </Link>
                    </h3>
                    <p className="text-[0.65rem] text-text-1 mb-3 line-clamp-2">{cp.verdict}</p>
                    <Link
                      href={`/compare/${cp.slug}`}
                      className="link text-[0.65rem] font-medium text-accent hover:text-accent-dim underline underline-offset-2"
                    >
                      Read comparison →
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section aria-labelledby="how-heading">
          <h2 id="how-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-4">
            How to Read Comparisons
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: "Free vs Free",
                desc: "Which free model gives you the best quality/limits?",
              },
              {
                title: "Free vs Paid",
                desc: "Is the Pro tier worth it? What do you lose on free?",
              },
              {
                title: "Paid vs Free Alt",
                desc: "What free tool replaces Cursor, Midjourney, Runway?",
              },
            ].map((item, i) => (
              <div key={i} className="p-4 bg-surface-1 border border-border-0 rounded-sm">
                <h3 className="text-xs font-semibold text-text-0 mb-1">{item.title}</h3>
                <p className="text-[0.65rem] text-text-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-surface-1 border-t border-border-0 py-4" role="contentinfo">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-text-2">
          <p>© 2026 Mohanraj Venkatachalam. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
