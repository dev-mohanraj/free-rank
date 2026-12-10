import { Metadata } from "next";
import { getRepository } from "@/lib/repo/factory";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedSection } from "@/components/home/FeaturedSection";

export const metadata: Metadata = {
  title: "Free AI Models & Tools Directory",
  description:
    "Find the best free AI models and tools. Daily re-ranked by Free Score. Compare free tiers, limits, commercial rights, and performance — no login required.",
  alternates: {
    canonical: "/",
  },
};

async function getFeaturedTools() {
  const repo = getRepository();
  const [entities, categories] = await Promise.all([
    repo.getPublishedEntities(),
    repo.getCategories(),
  ]);
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  return entities.slice(0, 8).map((e) => ({
    category: categoryMap.get(e.categoryId) ?? "AI",
    title: e.name,
    description: e.shortDescription ?? e.description.slice(0, 120),
    freeScore: e.freeScore,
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
      </main>
      <SiteFooter />
    </div>
  );
}
