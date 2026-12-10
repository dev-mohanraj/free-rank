import Link from "next/link";
import { ToolCard } from "./ToolCard";

interface FeaturedTool {
  category: string;
  title: string;
  description: string;
  freeScore: number;
  slug: string;
}

export async function FeaturedSection({
  tools,
}: {
  tools: FeaturedTool[];
}) {
  return (
    <section className="py-12 sm:py-16 border-y border-border-0" aria-label="Featured AI tools">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-10">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-text-0 mb-1 tracking-tight">
              Featured AI Tools
            </h2>
            <p className="text-sm text-text-1">
              Discover the most innovative AI platforms trusted by modern teams,
              creators, and startups worldwide.
            </p>
          </div>
          <Link
            href="/leaderboard"
            className="text-xs font-bold text-brand hover:text-brand-hover underline underline-offset-4"
          >
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {tools.map((tool) => (
            <ToolCard
              key={tool.slug}
              category={tool.category}
              title={tool.title}
              description={tool.description}
              freeScore={tool.freeScore}
              slug={tool.slug}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
