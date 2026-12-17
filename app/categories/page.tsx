import { ScenarioBoundary } from "@/components/catalog/ScenarioBoundary";
import { Directory } from "@/components/home/Directory";

export function generateMetadata() {
  return {
    title: "Explore AI categories",
    description: "Browse free AI tools and models by task, from coding and video to images and agents. Explore each category, check access options and compare alternatives.",
    alternates: { canonical: "/categories" },
  };
}

export default async function CategoriesPage({ searchParams }: {
  searchParams: Promise<{ scenario?: string | string[] }>;
}) {
  const { scenario } = await searchParams;
  return <ScenarioBoundary scenario={scenario}><Directory isIndex scenario={typeof scenario === "string" ? scenario : undefined} /></ScenarioBoundary>;
}
