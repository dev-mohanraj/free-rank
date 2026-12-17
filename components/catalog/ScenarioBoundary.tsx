import { Suspense, type ReactNode } from "react";
import { isMockMode } from "@/lib/env";

// A streamed fallback stays visible without JS. Only stream for the explicit slow demo.
export function ScenarioBoundary({ scenario, children }: { scenario: unknown; children: ReactNode }) {
  if (!isMockMode || scenario !== "slow") return children;
  return (
    <Suspense fallback={<p className="site-container py-16" role="status">Loading FreeRank…</p>}>
      {children}
    </Suspense>
  );
}
