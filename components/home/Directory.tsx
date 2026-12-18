import { developerAds } from "@/lib/advertising";
import { DeveloperSlot } from "./DeveloperSlot";
import { SponsorSlot } from "./SponsorSlot";
import Link from "next/link";
import { getCategoryCounts } from "@/lib/catalog";
import { env } from "@/lib/env";
import { getRepository } from "@/lib/repo/factory";
import { CategoryGrid } from "./CategoryGrid";
import { HeroSection } from "./HeroSection";
import { FeaturedSection } from "./FeaturedSection";

export async function Directory({ isIndex = false, scenario }: {
  isIndex?: boolean;
  scenario?: string;
}) {
  const repo = getRepository(scenario);
  const [entities, categories] = await Promise.all([repo.getPublishedEntities(), repo.getCategories()]);
  const counts = getCategoryCounts(entities, categories);
  const populated = categories.map(category => ({ ...category, count: counts.get(category.id) ?? 0,
    examples: entities.filter(item => item.categoryId === category.id || item.additionalCategoryIds?.includes(category.id))
      .sort((a,b) => a.name.localeCompare(b.name, "en")).slice(0, 3) }))
    .filter(category => category.count > 0).sort((a, b) => a.order - b.order);
  const { active, pages } = developerAds();
  const url = env.NEXT_PUBLIC_SITE_URL;
  const json = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: "FreeRank", url },
      { "@type": "Organization", name: "FreeRank", url },
      { "@type": "ItemList", name: "AI categories", itemListElement: populated.map((category, i) => ({
        "@type": "ListItem", name: category.name, position: i + 1,
        url: new URL("/categories/" + category.slug, url).href,
      })) },
    ],
  };

  return (
    <main className="site-container pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} />
      {active && !!populated.length && pages.includes(isIndex ? "categories" : "home") &&
        <DeveloperSlot key={isIndex ? "categories" : "home"} ad={active} />}
      <HeroSection isIndex={isIndex} count={entities.length} />
      <section id="categories" className="scroll-mt-40 border-t border-border-1 pt-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-mono text-sm uppercase tracking-widest">{isIndex ? "Browse by task" : "Explore by category"}</h2>
          {!isIndex && <Link className="text-sm text-accent hover:underline" href="/categories">All categories →</Link>}
        </div>
        <CategoryGrid categories={populated} />
      </section>
      {!!populated.length && <SponsorSlot repo={repo} placement={isIndex ? "categories" : "home"} />}
      {!isIndex && !!populated.length && <FeaturedSection entities={entities} />}
    </main>
  );
}
