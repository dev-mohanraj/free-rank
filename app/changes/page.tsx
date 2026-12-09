import { Metadata } from "next";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Weekly Free Tier Changes",
  description: "Track free tier changes: what was added, removed, or limited this week.",
  alternates: {
    canonical: "/changes",
  },
};

function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export default async function ChangesPage() {
  const repo = getRepository();
  const [catalog] = await Promise.all([repo.getCatalogDaily(90)]);
  const latest = catalog?.[0];

  return (
    <div className="min-h-screen bg-surface-0 text-text-0 flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/changes", label: "Weekly Changes", current: true },
          ]}
        />
        <div className="mb-6">
          <h1 className="text-3xl font-semibold text-text-0 tracking-tight">Weekly free-tier changes</h1>
          <p className="text-sm text-text-1 mt-0.5">
            Track what changed in free tiers this week. New models, removed free tiers, limit changes, score updates.
          </p>
        </div>

        <section className="mb-8" aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="text-xs font-semibold text-text-0 tracking-tight uppercase mb-4">Catalog Stats</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 rounded border border-border-0 bg-surface-1">
              <p className="text-sm font-mono-data font-bold text-text-0">
                {latest?.published ?? "—"}
              </p>
              <p className="text-sm text-text-1 mt-1">Published Models</p>
            </div>
            <div className="p-4 rounded border border-border-0 bg-surface-1">
              <p className="text-sm font-mono-data font-bold text-success">
                {latest?.added ?? "—"}
              </p>
              <p className="text-sm text-text-1 mt-1">Added This Week</p>
            </div>
            <div className="p-4 rounded border border-border-0 bg-surface-1">
              <p className="text-sm font-mono-data font-bold text-danger">
                {latest?.removed ?? "—"}
              </p>
              <p className="text-sm text-text-1 mt-1">Removed This Week</p>
            </div>
            <div className="p-4 rounded border border-border-0 bg-surface-1">
              <p className="text-sm font-mono-data font-bold text-brand">
                {latest?.medianScore ?? "—"}
              </p>
              <p className="text-sm text-text-1 mt-1">Median Free Score</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="changes-heading">
          <h2 id="changes-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-4">
            Recent Changes
          </h2>
          {catalog.length === 0 ? (
          <Empty>
            <EmptyTitle>No changes recorded yet</EmptyTitle>
            <EmptyDescription>
              Free tier change tracking begins once the first snapshot is ingested.
            </EmptyDescription>
          </Empty>
        ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">Date</TableHead>
                    <TableHead>Models Published</TableHead>
                    <TableHead className="text-right w-24">Added</TableHead>
                    <TableHead className="text-right w-24">Removed</TableHead>
                    <TableHead className="text-right w-24">Median Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {catalog.slice(0, 12).map((day, index) => (
                    <TableRow
                      key={index}
                      className="hover:bg-surface-1 transition-colors"
                    >
                      <TableCell className="py-2.5 px-4 font-mono-data text-text-1">
                        {formatDate(day.date)}
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-right font-mono-data text-text-0">
                        {day.published ?? "—"}
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-right font-mono-data text-success">
                        {day.added ?? "—"}
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-right font-mono-data text-danger">
                        {day.removed ?? "—"}
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-right font-mono-data text-brand">
                        {day.medianScore ?? "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>

        <section className="mt-8" aria-labelledby="newsletter-heading">
          <h2 id="newsletter-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-4">
            Get Weekly Changes via Email
          </h2>
          <p className="text-base text-text-1 mb-4">
            Subscribe to The Index newsletter for a weekly digest of free tier changes, new models, and savings opportunities.
          </p>
          <form className="flex flex-col sm:flex-row gap-2 max-w-md" action="/api/waitlist" method="POST">
            <input type="hidden" name="source" value="changes-page" />
            <label htmlFor="email" className="sr-only">Email address</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="you@example.com"
              required
              className="flex-1 px-3 py-2 rounded-sm border border-border-0 bg-surface-0 text-text-0 placeholder-text-2 focus:outline-none focus:ring-1 focus:ring-brand"
            />
            <Button type="submit">Subscribe</Button>
          </form>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
