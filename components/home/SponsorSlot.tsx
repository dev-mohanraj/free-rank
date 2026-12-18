import { AdSenseUnit } from "./AdSenseUnit";
import { adConfig, adsenseSetup, sponsorAllowed, type Placement } from "@/lib/advertising";
import type { Repository } from "@/lib/repo";

export async function SponsorSlot({ repo, placement }: { repo: Repository; placement: Placement }) {
  if (process.env.ADS_PROVIDER === "adsense") {
    const setup = adsenseSetup();
    const slot = setup.slots[placement];
    if (!setup.enabled || !setup.pages.includes(placement) || !slot || !setup.client) return null;
    return <AdSenseUnit key={placement} client={setup.client} slot={slot} />;
  }
  const config = adConfig();
  if (!config?.ADS_PLACEMENTS.includes(placement)) return null;
  const offer = await repo.getOfferById(config.ADS_OFFER_ID).catch(() => null);
  if (!offer || offer.id !== config.ADS_OFFER_ID || !sponsorAllowed(offer)) return null;
  return <aside aria-label="Advertisement" className="my-6 rounded-xl border border-border-1 bg-surface-1 p-5">
    <p className="eyebrow">Sponsored</p>
    <a className="font-semibold text-accent underline" rel="sponsored nofollow noopener" href={"/go/" + offer.id}>{offer.label} ↗</a>
    <p className="text-sm text-text-1">Sponsorship never affects our rankings.</p>
  </aside>;
}
