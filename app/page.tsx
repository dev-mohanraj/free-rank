import { Metadata } from "next";
import { getRepository } from "@/lib/repo/factory";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedSection, type FeaturedTool } from "@/components/home/FeaturedSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { BlogSection } from "@/components/home/BlogSection";
import { NewsletterSection } from "@/components/home/NewsletterSection";

export const metadata: Metadata = {
  title: "Free AI Models & Tools Directory",
  description:
    "Find the best free AI models and tools. Daily re-ranked by Free Score. Compare free tiers, limits, commercial rights, and performance — no login required.",
  alternates: {
    canonical: "/",
  },
};

async function getFeaturedTools(): Promise<FeaturedTool[]> {
  const repo = getRepository();
  const [entities, categories] = await Promise.all([
    repo.getPublishedEntities(),
    repo.getCategories(),
  ]);
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  return entities.slice(0, 8).map((e) => ({
    brand: categoryMap.get(e.categoryId) ?? "AI",
    brandColor: "primary",
    title: e.name,
    description: e.shortDescription ?? e.description.slice(0, 120),
    price: "free" as const,
    rating: Math.round((e.starRating ?? 4) * 10) / 10,
    slug: e.slug,
  }));
}

export default async function HomePage() {
  const tools = await getFeaturedTools();

  return (
    <div className="min-h-screen bg-surface-0 text-text-0 flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <HeroSection />
        <FeaturedSection tools={tools} />
        <TestimonialsSection />
        <BlogSection />
        <NewsletterSection />
      </main>
      <SiteFooter />
    </div>
  );
}
