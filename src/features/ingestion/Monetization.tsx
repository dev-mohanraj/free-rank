import { adConfig, adsenseSetup, providers, sponsorAllowed } from "@/lib/advertising";
import { getRepository } from "@/lib/repo/factory";
import { button, field } from "./EntryEditor";
import { RevenueEstimate } from "./RevenueEstimate";

export async function Monetization({ provider, placement }: { provider: string; placement: string }) {
  const config = adConfig();
  const google = adsenseSetup();
  const offer = config ? await getRepository().getOfferById(config.ADS_OFFER_ID).catch(() => null) : null;
  const direct = config && sponsorAllowed(offer);
  const key = Object.hasOwn(providers, provider) ? provider as keyof typeof providers : "adsense";
  const page = placement === "categories" ? "categories" : "home";
  const delivery = google.enabled ? "AdSense · Consent required" : direct ? "Direct sponsor enabled" : "Ads off";
  const pages = google.enabled ? google.pages : direct ? config.ADS_PLACEMENTS : [];
  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-2xl font-bold">Monetization</h2>
      <span className="rounded-full bg-accent-bg px-3 py-1 text-sm font-semibold text-accent">{delivery}</span>
    </div>
    <p className="text-sm text-text-1">{pages.length ?
      "Configured after category cards on " + pages.map(p => p === "home" ? "the homepage" : "the category directory").join(" and ") + "." :
      config ? "Sponsor unavailable. Check the offer and destination." :
      process.env.ADS_ENABLED === "true" ? "Incomplete configuration. Delivery is disabled." : "Public ads are disabled. Previews never request ads or record clicks."}</p>
    <section className="space-y-3 rounded-xl border border-border-1 bg-surface-1 p-5">
      <h3 className="text-lg font-semibold">Google AdSense setup</h3>
      <p className="text-sm text-text-1">Verify ownership before enabling ads. These checks reflect server settings. Google confirms approval in your AdSense account.</p>
      <ul className="divide-y divide-border-1">
        {google.checks.map(check => <li className="flex items-center justify-between gap-4 py-2 text-sm" key={check.label}>
          {check.label}<span className={check.ready ? "text-success" : "text-text-2"}>{check.ready ? "Ready" : "Pending"}</span>
        </li>)}
      </ul>
      <p className="text-sm text-text-1">Each visitor also needs an affirmative signal from your consent manager. Until then, the ad stays hidden.</p>
      <details>
        <summary className="cursor-pointer font-semibold text-accent">Setup instructions</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-text-1 wrap-anywhere">
          <li>Set ADS_PROVIDER=adsense, enter your ca-pub ID in ADSENSE_CLIENT_ID and set ADSENSE_VERIFY=true. Keep ADS_ENABLED=false.</li>
          <li>Deploy, check /ads.txt and request site review in Google AdSense. Leave Auto ads off.</li>
          <li>Configure the consent manager and set ADSENSE_HOME_SLOT or ADSENSE_CATEGORIES_SLOT for each selected page in ADS_PLACEMENTS.</li>
          <li>After approval, set ADSENSE_APPROVED=true and ADS_ENABLED=true on the production host. Redeploy to apply changes.</li>
        </ol>
      </details>
    </section>
    <form action="/admin#queue" className="space-y-4 rounded-xl border border-border-1 bg-surface-1 p-5">
      <h3 className="text-lg font-semibold">Preview a placement</h3>
      <input type="hidden" name="view" value="monetization"/>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid min-w-0 gap-1 text-sm">Provider
          <select name="provider" defaultValue={key} className={field}>
            {Object.entries(providers).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="grid min-w-0 gap-1 text-sm">After category cards
          <select name="placement" defaultValue={page} className={field}>
            <option value="home">Homepage</option><option value="categories">Category directory</option>
          </select>
        </label>
      </div>
      <button className={button}>Update preview</button>
      <div className="rounded-xl border border-dashed border-border-1 bg-surface-0 p-4 text-center">
        <p className="eyebrow">{page === "home" ? "Homepage" : "Category directory"} · Preview only</p>
        <div className="grid min-h-24 content-center gap-1">
          <h4 className="font-semibold">{providers[key]}</h4>
          <p className="text-sm text-text-1">{key === "direct" ? "Sponsored · " + (offer?.label || "Your sponsor message") :
            key === "adsense" ? "Advertisement · Responsive display unit" : "Planning only. This network has no active integration."}</p>
        </div>
      </div>
    </form>
    <RevenueEstimate />
    <p className="text-sm text-text-1">One ad per selected page. Rankings and Free Scores stay independent.</p>
  </section>;
}
