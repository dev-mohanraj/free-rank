import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DiscoveryQueue } from "@/src/features/ingestion/DiscoveryQueue";
import { CatalogPreview } from "@/src/features/ingestion/CatalogPreview";

export function generateMetadata(): Metadata {
  return {
    title: "AI catalog review preview",
    description: "Review unpublished AI apps, developer services and model candidates, including provider pricing evidence and open questions about free access.",
    alternates: { canonical: "/preview" },
    robots: { index: false, follow: false },
  };
}

export default async function PreviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (process.env.NODE_ENV !== "development") notFound();
  return <CatalogPreview><DiscoveryQueue params={await searchParams} /></CatalogPreview>;
}
