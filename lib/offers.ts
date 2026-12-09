import type { Offer } from "@/lib/schemas";

/**
 * Find the offer whose URL hostname matches the given external URL.
 * Used to route outbound clicks through /go/[offerId] for tracking.
 */
export function getOfferIdForUrl(url: string, offers: Offer[]): string | null {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    const offer = offers.find((o) => {
      try {
        const offerHost = new URL(o.url).hostname.replace(/^www\./, "").toLowerCase();
        return hostname === offerHost || hostname.endsWith(`.${offerHost}`);
      } catch {
        return false;
      }
    });
    return offer?.id || null;
  } catch {
    return null;
  }
}
