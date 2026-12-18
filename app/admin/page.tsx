import type { Metadata } from "next";
import { AdminDashboard } from "@/src/features/ingestion/AdminDashboard";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return {
    title: "Editorial administration",
    description: "Sign in to the private FreeRank editorial dashboard to review AI tools and model candidates, record decisions and inspect the team’s review history.",
    alternates: { canonical: "/admin" },
    robots: { index: false, follow: false },
  };
}

export default async function AdminPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <main className="page-main">
      <div className="site-container py-8">
        <header className="mb-6">
          <p className="eyebrow">FreeRank · Private</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Editorial desk</h1>
        </header>
        <AdminDashboard params={params} />
      </div>
    </main>
  );
}
