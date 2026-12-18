import Link from "next/link";
import { PAID_TOOLS } from "@/lib/subscriptions";
import type { Entity } from "@/lib/schemas";

export function FeaturedSection({ entities }: { entities: Entity[] }) {
  const published = new Set(entities.map(entity => entity.slug));
  const subscriptions = PAID_TOOLS.filter(tool => tool.candidateSlugs.some(slug => published.has(slug)));
  return (
    <div className="mt-10 grid gap-5 lg:grid-cols-2">
      {!!subscriptions.length ? (
        <section className="space-y-4 rounded-2xl border border-border-1 bg-surface-1 p-6 lg:col-span-2">
          <h2 className="font-mono text-sm uppercase tracking-widest">What are you still paying for?</h2>
          <p className="text-text-1">Pick a subscription to explore possible replacements. Check limits and rights before cancelling.</p>
          <div className="flex flex-wrap gap-3">
            {subscriptions.map(tool => (
              <Link key={tool.id} href={{ pathname: "/leaderboard", query: { q: tool.name } }}
                className="rounded-full border border-border-1 px-4 py-2 hover:border-accent">{tool.name} ↗</Link>
            ))}
          </div>
          <Link href="/calculator" className="inline-block font-semibold text-accent hover:underline">Calculate potential savings →</Link>
        </section>
      ) : (
        <section className="rounded-2xl border border-border-1 bg-surface-1 p-6 lg:col-span-2">
          <h2 className="mb-3 text-2xl font-bold">What are you still paying for?</h2>
          <Link href="/calculator">Check your subscription budget →</Link>
        </section>
      )}
      <section className="space-y-4 rounded-2xl border border-border-1 bg-surface-1 p-6">
        <h2 className="font-mono text-sm uppercase tracking-widest">Models and tools</h2>
        <p className="text-3xl font-semibold tracking-tight">See the whole lineup.</p>
        <p className="text-text-1">Filter by provider, hosting and type. Compare two options side by side.</p>
        <div className="flex flex-wrap gap-6 font-semibold text-accent">
          <Link href="/leaderboard">Browse the catalog →</Link>
          <Link href="/compare">Compare two options →</Link>
          <Link href="/changes">Check changes →</Link>
        </div>
      </section>
      <section className="space-y-4 rounded-2xl border border-border-1 bg-surface-1 p-6">
        <h2 className="font-mono text-sm uppercase tracking-widest">The State of Free AI</h2>
        <p className="text-3xl font-semibold tracking-tight">How much can you run yourself?</p>
        <Link className="inline-block font-semibold text-accent hover:underline" href="/state">Read the catalog report →</Link>
      </section>
    </div>
  );
}
