import type { Metadata } from "next";
import { getRepository } from "@/lib/repo/factory";
import { ChangeHistory } from "@/components/changes/ChangeHistory";

export function generateMetadata(): Metadata {
  return {
    title: "Free AI catalog changes",
    description: "Follow changes to the FreeRank catalog of AI models and tools. Review dated snapshots and see which free-tier changes have supporting evidence.",
    alternates: { canonical: "/changes" },
  };
}

type Props = { searchParams: Promise<{ scenario?: string }> };

export default async function ChangesPage({ searchParams }: Props) {
  const repo = getRepository((await searchParams).scenario);
  return <ChangeHistory snapshots={await repo.getCatalogDaily(90)} />;
}
