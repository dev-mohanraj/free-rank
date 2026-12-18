import type { Metadata } from "next";
import { PAID_TOOLS } from "@/lib/subscriptions";
import { isDemoMode } from "@/lib/env";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";
import { CalculatorClient, type CalculatorEntity } from "./CalculatorClient";

export function generateMetadata(): Metadata {
  return {
    title: "Build a free AI stack",
    description: "Plan a free AI replacement stack, compare hosting and commercial-use constraints, and estimate potential monthly and annual savings without signing up.",
    alternates: { canonical: "/calculator" },
  };
}

export default async function CalculatorPage({
  searchParams,
}: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const repo = getRepository(typeof query.scenario === "string" ? query.scenario : undefined);
  const [entities, categories, providers] = await Promise.all([repo.getPublishedEntities(), repo.getCategories(), repo.getProviders()]);
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const providerById = new Map(providers.map((provider) => [provider.id, provider]));
  const calculatorEntities: CalculatorEntity[] = entities.map((entity) => ({
    slug: entity.slug,
    name: entity.name,
    categoryName: categoryById.get(entity.categoryId)?.name ?? "Other",
    license: entity.license ?? null,
    hostingType: providerById.get(entity.providerId)?.hostingType ?? null,
    updatedAt: new Date(entity.updatedAt).toISOString(),
  }));

  return (
    <main className="page-main">
      <div className="site-container page-content calculator-page">
        <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Free stack planner</span></nav>
        <header className="page-intro"><p className="eyebrow">Free stack planner</p><h1>See what you could replace</h1><p>Start with the AI subscriptions you pay for. We will show catalog matches, trade-offs, and potential savings without pretending unknown data is free.</p></header>
        {calculatorEntities.length === 0 ? (
          <p role="status">No published entries yet. Savings estimates will be available once the catalog has alternatives to compare.</p>
        ) : (
          <CalculatorClient key={JSON.stringify(query)} entities={calculatorEntities} initialQuery={query} subscriptions={PAID_TOOLS.map(tool => isDemoMode ? tool : { ...tool, monthlyPrice: 0 })} isMock={isDemoMode} />
        )}
        <section className="content-section" aria-labelledby="planner-principles"><p className="eyebrow">How this works</p><h2 id="planner-principles">How to check your estimate</h2><div className="principle-grid"><article><strong>1. Declare your spend</strong><p>Edit the monthly price to match your bill, or add a custom subscription.</p></article><article><strong>2. Add constraints</strong><p>Local hosting and commercial rights can change whether a match is practical.</p></article><article><strong>3. Verify before switching</strong><p>Open the model detail page and check current limits, rights, and source dates.</p></article></div></section>
      </div>
    </main>
  );
}
