import Link from "next/link";
import { coldWeights, communityThreshold, providerLimit, scoreWeights } from "@/lib/free-score";

export function generateMetadata() {
  return {
    title: "Free Score methodology",
    description: "See how FreeRank calculates Free Score, handles missing evidence, balances providers and keeps affiliate income independent of AI model and tool rankings.",
    alternates: { canonical: "/methodology" },
  };
}

const percent = new Intl.NumberFormat("en", { style: "percent" });

export default function MethodologyPage() {
  return (
    <main className="site-container space-y-8 py-12">
      <Link href="/state" className="text-accent underline">← The State of Free AI</Link>
      <h1 className="text-5xl font-bold tracking-tight">How Free Score works</h1>
      <p className="max-w-prose">Version 1 is in testing. We withhold public scores until the input data has been reviewed. Advertising, affiliate clicks and sponsorships never contribute to the score.</p>
      <table className="w-full max-w-prose text-left">
        <caption className="pb-4 text-left font-bold">Weight of each factor</caption>
        <thead><tr><th>Factor</th><th>Standard</th><th>Low activity</th></tr></thead>
        <tbody>{Object.entries(scoreWeights).map(([key, weight]) => (
          <tr key={key} className="border-b border-border-1">
            <th scope="row" className="py-3 font-normal capitalize">{key}</th>
            <td>{percent.format(weight)}</td><td>{percent.format(coldWeights[key as keyof typeof coldWeights])}</td>
          </tr>
        ))}</tbody>
      </table>
      <section className="max-w-prose space-y-4">
        <h2 className="text-2xl font-semibold">From evidence to a score</h2>
        <p>Quality combines Arena Elo and the Artificial Analysis index. Popularity combines token usage, downloads and repository stars. We log-transform counts and compare each signal within its category. With fewer than five observations we use the catalog median as the center.</p>
        <p>Savings compares a paid price to estimated free value, capped at three times that value. Reliability reflects reviewed uptime and incident evidence. Missing signals use the midpoint. We reject submissions without any sourced observations.</p>
        <p>Community activity counts views, saves weighted three times and organic clicks over seven days. Below {communityThreshold} weighted actions across the catalog, quality and popularity take its share.</p>
        <h2 className="text-2xl font-semibold">How the list is ordered</h2>
        <p>We combine the factors into a score out of 100. Popularity breaks ties, followed by name. Each provider can occupy up to {providerLimit} featured positions. Remaining entries stay in the full list.</p>
        <p>The planned refresh time is 12:00 UTC. A refresh only counts once a complete snapshot has been saved.</p>
      </section>
    </main>
  );
}
