import { ScenarioBoundary } from "@/components/catalog/ScenarioBoundary";
import { Report } from "@/src/features/report/components/Report";

export function generateMetadata() {
  return {
    title: "The State of Free AI",
    description: "Explore the FreeRank catalog by task, model type and provider access. See what you can download, what runs in the cloud and which facts still need verification.",
    alternates: { canonical: "/state" },
  };
}

export default async function StatePage({ searchParams }: {
  searchParams: Promise<{ scenario?: string | string[] }>;
}) {
  const { scenario } = await searchParams;
  return (
    <ScenarioBoundary scenario={scenario}>
      <Report scenario={typeof scenario === "string" ? scenario : undefined} />
    </ScenarioBoundary>
  );
}
