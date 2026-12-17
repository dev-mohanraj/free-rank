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
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { error, saved } = await searchParams;
  return (
    <main className="page-main">
      <div className="site-container page-content">
        <header className="page-intro">
          <p className="eyebrow">FreeRank · Private</p>
          <h1>Editorial desk</h1>
        </header>
        <AdminDashboard error={error} saved={saved} />
      </div>
    </main>
  );
}
