import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogPreview } from "@/src/features/ingestion/CatalogPreview";

export function generateMetadata(): Metadata {
  return {
    title: "AI catalog review preview",
    description: "Review unpublished AI apps, developer services and model candidates, including provider pricing evidence and open questions about free access.",
    alternates: { canonical: "/preview" },
    robots: { index: false, follow: false },
  };
}

export default function PreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <CatalogPreview />;
}
