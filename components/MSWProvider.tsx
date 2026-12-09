"use client";

import { useEffect } from "react";
import { isMockMode, isDev } from "@/lib/env";

export function MSWProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Only enable MSW in development with mock mode
    // In production builds, this effect is a no-op
    if (!isMockMode || !isDev || process.env.NEXT_PHASE === "production-build") {
      return;
    }

    let active = true;

    async function enableMocking() {
      if (!active) return;
      try {
        // Dynamic import to avoid bundling MSW in production
        const { worker } = await import("@/src/mocks/browser");
        await worker.start({
          serviceWorker: {
            url: "/mockServiceWorker.js",
          },
        });
        console.log("[MSW] Mocking enabled");
      } catch (error) {
        console.warn("[MSW] Failed to start worker:", error);
      }
    }

    enableMocking();

    return () => {
      active = false;
    };
  }, [isMockMode, isDev]);

  return <>{children}</>;
}