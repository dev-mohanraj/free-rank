import { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/home/HeroSection";
import { TopModelsSection } from "@/components/home/TopModelsSection";
import { CategoryGridSection } from "@/components/home/CategoryGridSection";
import { WhyFreeRankSection } from "@/components/home/WhyFreeRankSection";
import { NewsletterSection } from "@/components/home/NewsletterSection";

export const metadata: Metadata = {
  title: "Free AI Models & Tools Directory",
  description:
    "Find the best free AI models and tools. Daily re-ranked by Free Score. Compare free tiers, limits, commercial rights, and performance — no login required.",
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  return (
    <div className="min-h-screen bg-surface-0 text-text-0 flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        <HeroSection />
        <TopModelsSection />
        <CategoryGridSection />
        <WhyFreeRankSection />
        <NewsletterSection />
      </main>

      <SiteFooter />
    </div>
  );
}
