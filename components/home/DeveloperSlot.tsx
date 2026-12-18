"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import type { DeveloperAd } from "@/lib/advertising";
import { useAdConsent } from "./AdSenseUnit";

declare global {
  interface Window {
    ethicalads?: { load: () => void };
  }
}

export function DeveloperSlot({ ad }: { ad: DeveloperAd }) {
  return useAdConsent() ? <DesktopSlot ad={ad} /> : null;
}

function DesktopSlot({ ad }: { ad: DeveloperAd }) {
  const container = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const onFailure = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new ResizeObserver(() => {
      if (!node.offsetWidth) return;
      observer.disconnect();
      setVisible(true);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (failed) return null;
  return <aside aria-label="Advertisement" ref={container}
    className="hidden min-h-24 py-3 text-center lg:block">
    {visible && (ad.network === "carbon" ? <CarbonCover src={ad.src} onFailure={onFailure} /> :
      <EthicalUnit publisher={ad.publisher} onFailure={onFailure} />)}
  </aside>;
}

type Failure = { onFailure: () => void };

function CarbonCover({ src, onFailure }: { src: string } & Failure) {
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = holder.current;
    if (!node || !node.offsetWidth || document.getElementById("_carbonads_js")) return;
    // Carbon inserts the creative beside its own script tag.
    const script = document.createElement("script");
    script.id = "_carbonads_js";
    script.async = true;
    script.src = src;
    script.onerror = onFailure;
    const frame = requestAnimationFrame(() => {
      if (node.offsetWidth && window.freeRankAdsAllowed === true) node.append(script);
    });
    return () => {
      cancelAnimationFrame(frame);
      script.onerror = null;
      node.replaceChildren();
    };
  }, [src, onFailure]);
  return <div ref={holder} />;
}

function EthicalUnit({ publisher, onFailure }: { publisher: string } & Failure) {
  const unit = useRef<HTMLDivElement>(null);
  return <>
    <div ref={unit} data-ea-publisher={publisher} data-ea-manual="true"
      data-ea-type="text" data-ea-dark-selector="html.dark" />
    <Script src="https://media.ethicalads.io/media/client/ethicalads.min.js"
      onError={onFailure} onReady={() => {
        const node = unit.current;
        if (!node?.offsetWidth || node.dataset.requested || !window.freeRankAdsAllowed) return;
        node.dataset.requested = "true";
        window.ethicalads?.load();
      }} />
  </>;
}
