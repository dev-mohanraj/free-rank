import { ComparisonBuilder } from "@/components/compare/Comparison";

export function generateMetadata() {
  return {
    title: "Compare AI models and tools",
    description: "Choose two AI models or tools to compare their providers, access options, licenses and available benchmark evidence before deciding which one to try.",
    alternates: { canonical: "/compare" },
  };
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; scenario?: string | string[] }>;
}) {
  const { q, scenario } = await searchParams;
  return <ComparisonBuilder initial={q} scenario={typeof scenario === "string" ? scenario : undefined} />;
}
