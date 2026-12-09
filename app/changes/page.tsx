import { Metadata } from "next";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";

export const metadata: Metadata = {
  title: "Weekly Free Tier Changes",
  description: "Track free tier changes: what was added, removed, or limited this week.",
  alternates: {
    canonical: "/changes",
  },
};

function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function ChangeBadge({ type }: { type: "added" | "removed" | "limited" | "score" }) {
  const styles: Record<string, string> = {
    added: "bg-success/10 text-success border-success/30",
    removed: "bg-danger/10 text-danger border-danger/30",
    limited: "bg-warning/10 text-warning border-warning/30",
    score: "bg-accent/10 text-accent border-accent/30",
  };
  const labels: Record<string, string> = {
    added: "added",
    removed: "removed",
    limited: "limited",
    score: "score",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[0.6rem] font-medium border ${styles[type]}`}>
      {labels[type]}
    </span>
  );
}

export default async function ChangesPage() {
  const repo = getRepository();
  const [catalog] = await Promise.all([repo.getCatalogDaily(90)]);

  // Mock weekly changes for demo
  const mockChanges = [
    { date: "2026-12-09", model: "FLUX.1 [schnell]", slug: "flux-1-schnell", type: "added" as const, detail: "New model added to index (Free Score: 92)" },
    { date: "2026-12-09", model: "Qwen2.5-Coder 7B", slug: "qwen2.5-coder-7b", type: "score" as const, detail: "Free Score updated: 87 → 89 (+2)" },
    { date: "2026-12-07", model: "Midjourney v6", slug: "midjourney-v6", type: "removed" as const, detail: "Free trial ended; no free tier available" },
    { date: "2026-12-05", model: "Runway Gen-3", slug: "gen-3-alpha", type: "limited" as const, detail: "Free credits reduced from 50 to 25/month" },
    { date: "2026-12-02", model: "Pika 1.5", slug: "pika-1.5", type: "added" as const, detail: "New model added to index (Free Score: 71)" },
    { date: "2026-11-30", model: "DeepSeek-Coder-V2", slug: "deepseek-coder-v2", type: "score" as const, detail: "Free Score updated: 89 → 91 (+2)" },
    { date: "2026-11-28", model: "Stable Diffusion XL", slug: "stable-diffusion-xl", type: "limited" as const, detail: "Hugging Face Inference API rate limits tightened" },
  ];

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
                <li aria-current="page" className="font-medium text-text-0">Weekly Changes</li>
              </ol>
            </nav>
            <h1 className="text-3xl font-semibold text-text-0 tracking-tight">Weekly free-tier changes</h1>
            <p className="text-base text-text-1 mt-2">
              Track what changed in free tiers this week. New models, removed free tiers, limit changes, score updates.
            </p>
          </div>
        </div>

        <section className="mb-8" aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="text-xs font-semibold text-text-0 tracking-tight uppercase mb-4">Catalog Stats</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 bg-surface-1 border border-border-0 rounded-sm">
              <p className="text-sm font-mono-data font-bold text-text-0">{catalog[0]?.published || 0}</p>
              <p className="text-sm text-text-1 mt-1">Published Models</p>
            </div>
            <div className="p-4 bg-surface-1 border border-border-0 rounded-sm">
              <p className="text-sm font-mono-data font-bold text-success">{catalog[0]?.added || 0}</p>
              <p className="text-sm text-text-1 mt-1">Added This Week</p>
            </div>
            <div className="p-4 bg-surface-1 border border-border-0 rounded-sm">
              <p className="text-sm font-mono-data font-bold text-danger">{catalog[0]?.removed || 0}</p>
              <p className="text-sm text-text-1 mt-1">Removed This Week</p>
            </div>
            <div className="p-4 bg-surface-1 border border-border-0 rounded-sm">
              <p className="text-sm font-mono-data font-bold text-accent">
                {catalog[0]?.medianScore || "—"}
              </p>
              <p className="text-sm text-text-1 mt-1">Median Free Score</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="changes-heading">
          <h2 id="changes-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-4">
            This Week's Changes
          </h2>
          <table className="data-table changes-table w-full text-sm">
            <thead>
              <tr className="text-left">
                <th scope="col" className="py-2 px-4 w-20">Date</th>
                <th scope="col" className="py-2 px-4">Model</th>
                <th scope="col" className="py-2 px-4 w-16">Type</th>
                <th scope="col" className="py-2 px-4">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-0">
              {mockChanges.map((change, index) => (
                <tr key={index} className="hover:bg-surface-1 transition-colors">
                  <td className="py-2.5 px-4 font-mono-data text-text-1">
                    {formatDate(change.date)}
                  </td>
                  <td className="py-2.5 px-4">
                    <Link
                      href={`/models/${change.slug}`}
                      className="link text-sm font-medium text-text-0 hover:text-accent"
                    >
                      {change.model}
                    </Link>
                  </td>
                  <td className="py-2.5 px-4">
                    <ChangeBadge type={change.type} />
                  </td>
                  <td className="py-2.5 px-4 text-text-1">{change.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mt-8" aria-labelledby="newsletter-heading">
          <h2 id="newsletter-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-4">
            Get Weekly Changes via Email
          </h2>
          <p className="text-base text-text-1 mb-4">
            Subscribe to "The Index" newsletter for a weekly digest of free tier changes, new models, and savings opportunities.
          </p>
          <form className="flex flex-col sm:flex-row gap-2 max-w-md" action="/api/waitlist" method="POST">
            <input type="hidden" name="source" value="changes-page" />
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
