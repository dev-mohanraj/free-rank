import type { Metadata } from "next";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";
import { CalculatorClient, type CalculatorEntity } from "./CalculatorClient";

export const metadata: Metadata = {
  title: "Build a free AI stack",
  description: "Plan a free AI replacement stack, compare constraints, and estimate potential savings without signing up.",
  alternates: {
    canonical: "/calculator",
  },
};

export default async function CalculatorPage() {
  const repo = getRepository();
  const [entities, categories, providers] = await Promise.all([repo.getPublishedEntities(), repo.getCategories(), repo.getProviders()]);
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const providerById = new Map(providers.map((provider) => [provider.id, provider]));
  const calculatorEntities: CalculatorEntity[] = entities.map((entity) => ({
    slug: entity.slug,
    name: entity.name,
    categorySlug: categoryById.get(entity.categoryId)?.slug ?? "other",
    categoryName: categoryById.get(entity.categoryId)?.name ?? "Other",
    shortDescription: entity.shortDescription ?? entity.description.slice(0, 140),
    freeScore: entity.freeScore,
    license: entity.license ?? null,
    hostingType: providerById.get(entity.providerId)?.hostingType ?? "cloud-only",
    updatedAt: new Date(entity.updatedAt).toISOString(),
  }));

  return (
    <main className="page-main">
      <div className="site-container page-content calculator-page">
        <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Free stack planner</span></nav>
        <header className="page-intro"><p className="eyebrow">Free stack planner</p><h1>See what you could replace</h1><p>Start with the AI subscriptions you pay for. We will show catalog matches, trade-offs, and potential savings without pretending unknown data is free.</p></header>
        <CalculatorClient entities={calculatorEntities} />
        <section className="content-section" aria-labelledby="planner-principles"><p className="eyebrow">How this works</p><h2 id="planner-principles">A useful estimate, not a cancellation promise</h2><div className="principle-grid"><article><strong>1. Declare your spend</strong><p>Edit the monthly price to match your bill, or add a custom subscription.</p></article><article><strong>2. Add constraints</strong><p>Local hosting and commercial rights can change whether a match is practical.</p></article><article><strong>3. Verify before switching</strong><p>Open the model detail page and check current limits, rights, and source dates.</p></article></div></section>
      </div>
    </main>
  );
}
