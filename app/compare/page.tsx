import { Metadata } from "next";
import Link from "next/link";
import { getRepository } from "@/lib/repo/factory";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Compare Models",
  description: "Compare free AI models side by side. Free vs free, free vs paid, paid vs free alternative.",
  alternates: {
    canonical: "/compare",
  },
};

export default async function ComparePage() {
  const repo = getRepository();
  const [entities, comparisonPages] = await Promise.all([
    repo.getPublishedEntities(),
    repo.getComparisonPages(),
  ]);

  const sortedEntities = [...entities].sort((a, b) => b.freeScore - a.freeScore);

  return (
    <div className="min-h-screen bg-surface-0 text-text-0 flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/compare", label: "Compare", current: true },
          ]}
        />
        <div className="mb-6">
          <h1 className="text-3xl font-semibold text-text-0 tracking-tight">Compare models</h1>
          <p className="text-sm text-text-1 mt-0.5">
            Side-by-side comparisons: free vs free, free vs paid, paid vs free alternative.
            Missing data shown as —, never zero.
          </p>
        </div>

        <section className="mb-8" aria-labelledby="compare-builder-heading">
          <h2 id="compare-builder-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-4">
            Build a Comparison
          </h2>
          <form className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl" action="/compare/result" method="GET">
            <div className="space-y-2">
              <SelectGroup>
                <SelectLabel>Model A</SelectLabel>
                <Select name="a" required>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a model…" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select a model…</SelectItem>
                    {sortedEntities.map((e) => (
                      <SelectItem key={e.id} value={e.slug}>
                        {e.name} ({e.freeScore})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SelectGroup>
            </div>
            <div className="space-y-2">
              <SelectGroup>
                <SelectLabel>Model B</SelectLabel>
                <Select name="b" required>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a model…" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select a model…</SelectItem>
                    {sortedEntities.map((e) => (
                      <SelectItem key={e.id} value={e.slug}>
                        {e.name} ({e.freeScore})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SelectGroup>
            </div>
            <div className="sm:col-span-2 flex items-end">
              <Button type="submit">Compare</Button>
            </div>
          </form>
        </section>

        <section className="mb-8" aria-labelledby="curated-heading">
          <h2 id="curated-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-4">
            Curated Comparisons
          </h2>
          {comparisonPages.length === 0 ? (
            <p className="text-sm text-text-1">No curated comparisons yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {comparisonPages.map((cp) => {
                const entityA = entities.find((e) => e.id === cp.entityAId);
                const entityB = entities.find((e) => e.id === cp.entityBId);
                const displayTitle = entityA && entityB
                  ? `${entityA.name} vs ${entityB.name}`
                  : cp.slug
                      .replace(/-/g, " ")
                      .replace(/\b\w/g, (c) => c.toUpperCase());
                return (
                  <Card key={cp.id} className="border-border-0 bg-surface-1">
                    <CardHeader>
                      <CardTitle className="text-xs font-semibold text-text-0">
                        <Link
                          href={`/compare/${cp.slug}`}
                          className="link hover:text-brand transition-colors"
                        >
                          {displayTitle}
                        </Link>
                      </CardTitle>
                      <CardDescription className="text-[0.65rem] text-text-1 line-clamp-2">
                        {cp.verdict}
                      </CardDescription>
                    </CardHeader>
                    <CardFooter>
                      <Link
                        href={`/compare/${cp.slug}`}
                        className="link text-[0.65rem] font-medium text-brand hover:text-brand-hover underline underline-offset-2"
                      >
                        Read comparison →
                      </Link>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        <section aria-labelledby="how-heading">
          <h2 id="how-heading" className="text-xl font-semibold text-text-0 tracking-tight mb-4">
            How to Read Comparisons
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: "Free vs Free",
                desc: "Which free model gives you the best quality/limits?",
              },
              {
                title: "Free vs Paid",
                desc: "Is the Pro tier worth it? What do you lose on free?",
              },
              {
                title: "Paid vs Free Alt",
                desc: "What free tool replaces Cursor, Midjourney, Runway?",
              },
            ].map((item, i) => (
              <Card key={i} className="border-border-0 bg-surface-1 p-4">
                <h3 className="text-xs font-semibold text-text-0 mb-1">{item.title}</h3>
                <p className="text-[0.65rem] text-text-1">{item.desc}</p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
