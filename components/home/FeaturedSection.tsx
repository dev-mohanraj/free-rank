import Link from "next/link";
import { ToolCard } from "./ToolCard";

export interface FeaturedTool {
  brand: string;
  brandColor: "primary" | "success" | "warning" | "info" | "danger";
  title: string;
  description: string;
  price: "free" | "paid";
  rating: number;
  slug: string;
}

export async function FeaturedSection({
  tools,
}: {
  tools: FeaturedTool[];
}) {
  return (
    <section className="Featured py-12 sm:py-16 border-y border-border-0" aria-label="Featured AI tools">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-10">
          <div>
            <h2 className="section-title text-2xl font-bold text-text-0 mb-1 tracking-tight">
              Featured AI Tools
            </h2>
            <p className="section-description text-text-1">
              Discover the most innovative AI platforms trusted by modern teams, creators,
              and startups worldwide.
            </p>
          </div>
          <Link
            href="/tools"
            className="featured-link text-sm font-bold text-accent hover:text-accent-dim underline underline-offset-4"
          >
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tools.map((tool) => (
            <ToolCard
              key={tool.slug}
              brand={tool.brand}
              brandColor={tool.brandColor}
              title={tool.title}
              description={tool.description}
              price={tool.price}
              rating={tool.rating}
              href={`/models/${tool.slug}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
