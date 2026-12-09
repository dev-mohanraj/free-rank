import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScoreChip } from "@/components/ui/score-chip";

export async function TopModelsSection() {
  const repo = getRepository();
  const [topModels, providers] = await Promise.all([
    repo.getLeaderboard(undefined, 6),
    repo.getProviders(),
  ]);
  const providerMap = new Map(providers.map((p) => [p.id, p]));

  return (
    <section className="py-8 border-y border-border-0" aria-labelledby="top-models-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 id="top-models-heading" className="text-xl font-semibold text-text-0 tracking-tight">
            Top Free Models Today
          </h2>
          <Link
            href="/leaderboard"
            className="link text-xs font-medium text-brand hover:text-brand-hover underline underline-offset-2"
          >
            View all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Rank</TableHead>
                <TableHead>Model</TableHead>
                <TableHead className="text-right w-20">Free Score</TableHead>
                <TableHead className="text-right w-32">Provider</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topModels.map((entity, index) => {
                const provider = providerMap.get(entity.providerId);
                return (
                  <TableRow
                    key={entity.id}
                    className="hover:bg-surface-1 transition-colors"
                  >
                    <TableCell className="py-2.5 px-4 font-mono-data text-text-2">
                      #{index + 1}
                    </TableCell>
                    <TableCell className="py-2.5 px-4">
                      <Link
                        href={`/models/${entity.slug}`}
                        className="link text-sm font-medium text-text-0 hover:text-brand block"
                      >
                        {entity.name}
                      </Link>
                      <p className="text-sm text-text-1 truncate max-w-xs">
                        {entity.shortDescription}
                      </p>
                    </TableCell>
                    <TableCell className="py-2.5 px-4 text-right">
                      <ScoreChip score={entity.freeScore} />
                    </TableCell>
                    <TableCell className="py-2.5 px-4 text-right font-mono-data text-text-1">
                      {provider ? provider.name : entity.providerId}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
  );
}
