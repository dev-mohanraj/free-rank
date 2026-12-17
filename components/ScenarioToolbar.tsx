"use client";

import { useSearchParams } from "next/navigation";
import { isMockMode, isDev } from "@/lib/env";

const scenarios = ["normal", "empty", "error", "slow"];

export function ScenarioToolbar() {
  const params = useSearchParams();
  if (!isMockMode || !isDev) return null;
  return (
    <aside className="fixed bottom-4 right-4 rounded-lg border border-border-1 bg-surface-1 p-4 text-sm">
      <strong>Mock scenario</strong>
      <div className="mt-2 flex flex-wrap gap-2">
        {scenarios.map(scenario => (
          <button key={scenario} className="rounded-lg border border-border-1 p-2 aria-pressed:text-accent"
            aria-pressed={(params.get("scenario") ?? "normal") === scenario}
            onClick={() => {
              const url = new URL(window.location.href);
              if (scenario === "normal") url.searchParams.delete("scenario");
              else url.searchParams.set("scenario", scenario);
              window.location.assign(url.href);
            }}>{scenario}</button>
        ))}
      </div>
    </aside>
  );
}
