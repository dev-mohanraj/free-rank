import { ScenarioBoundary } from "@/components/catalog/ScenarioBoundary";
import { Directory } from "@/components/home/Directory";

export function generateMetadata() {
  return {
    title: "Free AI Models & Tools Directory",
    description: "Discover free AI models and tools for coding, video, images and agents. Compare access options, explore alternatives and estimate subscription savings.",
    alternates: { canonical: "/" },
  };
}

export default async function HomePage({ searchParams }: {
  searchParams: Promise<{ scenario?: string | string[] }>;
}) {
  const { scenario } = await searchParams;
  return <ScenarioBoundary scenario={scenario}><Directory scenario={typeof scenario === "string" ? scenario : undefined} /></ScenarioBoundary>;
}
