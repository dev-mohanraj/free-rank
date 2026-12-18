"use client";

import { isFreeRankOrigin } from "@/lib/site-origin";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

declare global {
  interface Window {
    freeRankAdsAllowed?: boolean;
    adsbygoogle?: Array<Record<string, never>>;
  }
}

// The consent manager must publish both its initial decision and subsequent changes.
function subscribe(update: () => void) {
  window.addEventListener("freerank:ads-consent", update);
  return () => window.removeEventListener("freerank:ads-consent", update);
}

function permitted() {
  return isFreeRankOrigin(window.location.origin) && window.freeRankAdsAllowed === true;
}

function serverDefault() {
  return false;
}

export function useAdConsent() {
  return useSyncExternalStore(subscribe, permitted, serverDefault);
}

export function AdSenseHead({ client }: { client: string }) {
  const pathname = usePathname();
  const allowed = useAdConsent();
  if (!allowed || /^\/(admin|preview)(\/|$)/.test(pathname)) return null;
  return <script async crossOrigin="anonymous"
    src={"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + client} />;
}

export function AdSenseUnit({ client, slot }: { client: string; slot: string }) {
  const allowed = useAdConsent();
  const [failed, setFailed] = useState(false);

  function requestAd(node: HTMLModElement | null) {
    if (!node || !permitted() || node.dataset.requested || node.dataset.adsbygoogleStatus) return;
    node.dataset.requested = "true";
    try {
      (window.adsbygoogle ??= []).push({});
    } catch {
      setFailed(true);
    }
  }

  if (!allowed || failed) return null;
  return <aside aria-label="Advertisement" className="my-6 space-y-2">
    <p className="text-center text-xs text-text-2">Advertisement</p>
    <ins ref={requestAd} className="adsbygoogle block w-full h-24" data-ad-client={client} data-ad-slot={slot} />
  </aside>;
}
