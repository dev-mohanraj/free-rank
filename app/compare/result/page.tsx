import { ComparisonResult } from "@/components/compare/Comparison";

export function generateMetadata() {
  return {
    title: "Your AI comparison",
    description: "Review your two selected AI models or tools side by side, check their access options and licenses, and explore available benchmark sources and dates.",
    robots: { index: false },
    alternates: { canonical: "/compare" },
  };
}

export default async function ResultPage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string | string[]; b?: string | string[] }>;
}) {
  return <ComparisonResult selection={await searchParams} />;
}
