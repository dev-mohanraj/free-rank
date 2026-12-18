import { ScenarioBoundary } from "@/components/catalog/ScenarioBoundary";
import type { Metadata } from "next";
import { CatalogResults } from "@/components/catalog/CatalogResults";
import type { CatalogParams } from "@/lib/catalog";

export function generateMetadata(): Metadata {
  return {
    title: "AI rankings and catalog search",
    description: "Search FreeRank’s AI catalog by task, provider, or name. Filter models and tools by hosting type, then open their profiles or compare two options.",
    alternates: { canonical: "/leaderboard" },
  };
}

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<CatalogParams> }) {
  const params = await searchParams;
  return <ScenarioBoundary scenario={params.scenario}><CatalogResults params={params} /></ScenarioBoundary>;
}
