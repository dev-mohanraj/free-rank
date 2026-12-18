import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogResults } from "@/components/catalog/CatalogResults";
import type { CatalogParams } from "@/lib/catalog";
import { getRepository } from "@/lib/repo/factory";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<CatalogParams>;
};

async function resolveCategory(params: Props["params"]) {
  const { slug } = await params;
  return (await getRepository().getCategoryBySlug(slug)) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await resolveCategory(params);
  return {
    title: category.name + " AI models and tools",
    description: `Browse ${category.name} on FreeRank. Find AI models and tools by provider and hosting type, explore individual profiles and compare options for your task.`,
    alternates: { canonical: "/categories/" + category.slug },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  return <CatalogResults category={await resolveCategory(params)} params={await searchParams} />;
}
