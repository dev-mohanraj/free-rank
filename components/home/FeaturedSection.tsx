import Link from "next/link";
import { PAID_TOOLS } from "@/lib/subscriptions";
import type { Entity } from "@/lib/schemas";

export function FeaturedSection({ entities }: { entities: Entity[] }) {
  const published = new Set(entities.map(entity => entity.slug));
  const subscriptions = PAID_TOOLS.filter(tool => tool.candidateSlugs.some(slug => published.has(slug)));
  return (
    <div className="mt-12 space-y-10">
      {!!subscriptions.length && (
        <section className="space-y-5 border-t border-border-1 pt-5">
          <h2 className="font-mono text-sm uppercase tracking-widest">02 / What are you still paying for?</h2>
          <p className="text-text-1">Pick a subscription to explore possible replacements. Check limits and rights before cancelling.</p>
          <div className="flex flex-wrap gap-3">
            {subscriptions.map(tool => (
              <Link key={tool.id} href={{ pathname: "/leaderboard", query: { q: tool.name } }}
                className="rounded-full border border-border-1 px-4 py-2 hover:border-accent">{tool.name} ↗</Link>
            ))}
          </div>
          <Link href="/calculator" className="inline-block font-semibold text-accent hover:underline">Calculate potential savings →</Link>
        </section>
      )}
      <section className="space-y-5 border-t border-border-1 pt-5">
        <h2 className="font-mono text-sm uppercase tracking-widest">03 / Models and tools</h2>
        <p className="text-3xl font-semibold tracking-tight">See the whole lineup.</p>
        <p className="text-text-1">Filter by provider, hosting and type. Compare two options side by side.</p>
        <div className="flex flex-wrap gap-6 font-semibold text-accent">
          <Link href="/leaderboard">Browse the catalog →</Link>
          <Link href="/compare">Compare two options →</Link>
          <Link href="/changes">Check changes →</Link>
        </div>
      </section>
      <section className="space-y-5 border-t border-border-1 pt-5">
        <h2 className="font-mono text-sm uppercase tracking-widest">04 / The State of Free AI</h2>
        <p className="text-3xl font-semibold tracking-tight">How much can you run yourself?</p>
        <Link className="inline-block font-semibold text-accent hover:underline" href="/state">Read the catalog report →</Link>
      </section>
    </div>
  );
}
