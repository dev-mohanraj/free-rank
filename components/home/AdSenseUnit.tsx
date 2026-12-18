"use client";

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
  return window.location.origin === "https://freerank.dev" && window.freeRankAdsAllowed === true;
}

function serverDefault() {
  return false;
}

export function AdSenseHead({ client }: { client: string }) {
  const pathname = usePathname();
  const allowed = useSyncExternalStore(subscribe, permitted, serverDefault);
  if (!allowed || /^\/(admin|preview)(\/|$)/.test(pathname)) return null;
  return <script async crossOrigin="anonymous"
    src={"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + client} />;
}

export function AdSenseUnit({ client, slot }: { client: string; slot: string }) {
  const allowed = useSyncExternalStore(subscribe, permitted, serverDefault);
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
