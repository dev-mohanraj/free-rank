import { ComparisonTable, getPublishedPair } from "@/components/compare/Comparison";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const [a, b] = await getPublishedPair(slug);
  const names = [a, b].map(({ name }) => name.replace(/ [(][^()]+[)]$/, "").slice(0, 22)).join(" vs ");
  return {
    title: names,
    description: `Compare ${names} on hosting, licenses and benchmarks. Check the source dates and open either entry for details before you switch.`.slice(0, 160),
    alternates: { canonical: `/compare/${slug}` },
  };
}

export default async function PublishedComparison({ params }: Props) {
  return <ComparisonTable pair={await getPublishedPair((await params).slug)} />;
}
