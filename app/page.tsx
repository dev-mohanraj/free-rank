import { Metadata } from "next";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";

export const metadata: Metadata = {
  title: "Free AI Models & Tools Directory",
  description:
    "Find the best free AI models and tools. Daily re-ranked by Free Score. Compare free tiers, limits, and commercial rights. No login required.",
  alternates: {
    canonical: "/",
  },
};

async function getHeroData() {
  const repo = getRepository();
  const [entities, leaderboard, providers, categories] = await Promise.all([
    repo.getPublishedEntities(),
    repo.getLeaderboard(undefined, 6),
    repo.getProviders(),
    repo.getCategories(),
  ]);
  return { totalEntities: entities.length, topModels: leaderboard, providers, categories };
}

export default async function HomePage() {
  const { totalEntities, topModels, providers, categories } = await getHeroData();
  const providerMap = new Map(providers.map((p) => [p.id, p]));
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="min-h-screen bg-surface-0 text-text-0 flex flex-col">
      <main className="flex-1">
        <section className="py-12 sm:py-16 lg:py-20" aria-labelledby="hero-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <h1
                id="hero-heading"
                className="text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight tracking-tight text-text-0 mb-3"
              >
                Replace Paid AI with <span className="text-accent">Free Models &amp; Tools</span>
              </h1>
              <p className="text-base text-text-1 mb-6 max-w-xl mx-auto leading-relaxed">
                Daily re-ranked directory of free AI models and tools. Compare free tiers, limits, commercial rights, and
                performance — no login required.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
                <Link
                  href="/calculator"
                  className="btn-link px-4 py-2 rounded-sm bg-accent text-on-accent text-xs font-semibold hover:bg-accent-dim transition-colors w-full sm:w-auto"
                >
                  Calculate Your Savings
                </Link>
                <Link
                  href="/leaderboard"
                  className="btn-link px-4 py-2 rounded-sm border border-border-0 text-text-0 text-xs font-medium hover:bg-surface-1 transition-colors w-full sm:w-auto"
                >
                  View Leaderboard
                </Link>
              </div>
              <p className="text-sm text-text-2">
                {totalEntities}+ models &nbsp;•&nbsp; Updated daily at 12:00 UTC &nbsp;•&nbsp; No account needed
              </p>
            </div>
          </div>
        </section>

        <section className="py-8 border-y border-border-0" aria-labelledby="top-models-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <h2 id="top-models-heading" className="text-xl font-semibold text-text-0 tracking-tight">
                Top Free Models Today
              </h2>
              <Link
                href="/leaderboard"
                className="link text-xs font-medium text-accent hover:text-accent-dim underline underline-offset-2"
              >
                View all →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-full" role="table">
                <thead>
                  <tr className="text-left">
                    <th scope="col" className="py-2 px-4 w-12">Rank</th>
                    <th scope="col" className="py-2 px-4">Model</th>
                    <th scope="col" className="py-2 px-4 text-right w-20">Free Score</th>
                    <th scope="col" className="py-2 px-4 text-right w-32">Provider</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-0">
                  {topModels.map((entity, index) => {
                    const provider = providerMap.get(entity.providerId);
                    const category = categoryMap.get(entity.categoryId);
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
                          <p className="text-sm text-text-1 truncate max-w-xs">{entity.shortDescription}</p>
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
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="py-8" aria-labelledby="categories-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="categories-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-6">
              Browse by Category
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { slug: "developer", name: "Developer Tools", icon: "⌨️" },
                { slug: "video", name: "Video Generation", icon: "🎬" },
                { slug: "image", name: "Image Generation", icon: "🖼️" },
                { slug: "agents", name: "AI Agents", icon: "🤖" },
              ].map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="btn-link group flex items-center gap-2 bg-surface-1 border border-border-0 rounded-sm p-3 hover:bg-surface-2 hover:border-border-1 transition-colors"
                >
                  <span className="text-xs">{cat.icon}</span>
                  <span className="text-xs font-medium text-text-0 group-hover:text-accent transition-colors">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-8 bg-surface-1 border-y border-border-0" aria-labelledby="why-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="why-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-6">
              Why FreeRank?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  title: "Free Score",
                  description:
                    "0–100 score based on free tier generosity, quality, limits, commercial rights, and community trust.",
                },
                {
                  title: "Daily Re-rank",
                  description:
                    "Rankings update every day at 12:00 UTC. Full attribution for every change.",
                },
                {
                  title: "Honest Comparisons",
                  description:
                    "Missing data shown as —, never zero. Differences highlighted, not buried.",
                },
              ].map((item, i) => (
                <div key={i} className="p-4">
                  <h3 className="text-base font-semibold text-text-0 mb-1">{item.title}</h3>
                  <p className="text-sm text-text-1">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-8" aria-labelledby="newsletter-heading">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 id="newsletter-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-3">
              Stay Updated
            </h2>
            <p className="text-base text-text-1 mb-4">
              Weekly digest of free tier changes, new models, and savings opportunities.
            </p>
            <form className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto" action="/api/waitlist" method="POST">
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="you@example.com"
                required
                className="flex-1 px-3 py-2 rounded-sm border border-border-0 bg-surface-0 text-text-0 placeholder-text-2 focus:outline-none focus:ring-1 focus:ring-accent"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-sm bg-accent text-on-accent text-xs font-semibold hover:bg-accent-dim transition-colors"
              >
                Subscribe
              </button>
            </form>
            <p className="text-xs text-text-2 mt-2">
              By subscribing, you agree to our Privacy Policy.
            </p>
          </div>
        </section>
      </main>

      <footer className="bg-surface-1 border-t border-border-0 py-6" role="contentinfo">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-4">
            <div>
              <h4 className="text-xs font-semibold text-text-0 mb-2">Product</h4>
              <ul className="space-y-1 text-xs text-text-1">
                <li><Link href="/leaderboard" className="link">Leaderboard</Link></li>
                <li><Link href="/calculator" className="link">Savings Calculator</Link></li>
                <li><Link href="/categories/developer" className="link">Developer Tools</Link></li>
                <li><Link href="/categories/video" className="link">Video Generation</Link></li>
                <li><Link href="/categories/image" className="link">Image Generation</Link></li>
                <li><Link href="/categories/agents" className="link">AI Agents</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-text-0 mb-2">Resources</h4>
              <ul className="space-y-1 text-xs text-text-1">
                <li><Link href="/compare" className="link">Model Comparisons</Link></li>
                <li><Link href="/changes" className="link">Weekly Changes</Link></li>
                <li><Link href="/methodology" className="link">Scoring Methodology</Link></li>
                <li><Link href="/api/docs" className="link">API Documentation</Link></li>
                <li><Link href="/accessibility" className="link">Accessibility</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-text-0 mb-2">Company</h4>
              <ul className="space-y-1 text-xs text-text-1">
                <li><Link href="/about" className="link">About FreeIndex Media</Link></li>
                <li><Link href="/partners" className="link">Partner With Us</Link></li>
                <li><Link href="/privacy" className="link">Privacy Policy</Link></li>
                <li><Link href="/terms" className="link">Terms of Service</Link></li>
                <li><Link href="/contact" className="link">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-text-0 mb-2">Legal</h4>
              <ul className="space-y-1 text-xs text-text-1">
                <li><Link href="/disclosure" className="link">Affiliate Disclosure</Link></li>
                <li><Link href="/editorial" className="link">Editorial Policy</Link></li>
                <li><Link href="/copyright" className="link">Copyright Notice</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-4 border-t border-border-0 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-text-2">
            <p>© 2026 Mohanraj Venkatachalam. All rights reserved.</p>
            <p>
              FreeRank is a product of <strong>FreeIndex Media</strong>. Free Score methodology is open; data CC BY 4.0.
            </p>
          </div>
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
