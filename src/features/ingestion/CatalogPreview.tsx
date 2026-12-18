import { plans, pricingSnapshot } from "./pricing";
import { Decision, EditorialSummary } from "./Editorial";
import models from "@/data/reviewed-models.json";
import { manifest } from "./review";

const checked = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
const grid = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";
const card = "min-w-0 rounded-xl border border-border-1 bg-surface-1 p-5";

export async function CatalogPreview({ children }: { children: React.ReactNode }) {
  const pricing = await pricingSnapshot();
  const reviewed = manifest.parse(models);
  const modelKeys = reviewed.map(model => JSON.stringify(model));
  const planKeys = plans.items.map((plan, i) => JSON.stringify([plan, pricing[i]?.status, pricing[i]?.excerpt]));
  return (
    <main className="site-container py-12">
      <p className="font-mono text-sm uppercase tracking-widest text-accent">Local preview · Unpublished</p>
      <h1 className="mt-3 text-4xl font-bold">What can I use for free?</h1>
      <p className="mt-3 text-text-1">A free chat plan doesn’t guarantee free API access. These drafts have no scores or rankings.</p>
      <EditorialSummary identities={[...planKeys, ...modelKeys]} modelKeys={modelKeys} />
      <a className="mt-4 inline-block text-accent" href="#discovery">Browse discovery queue ↓</a>
      <h2 className="mt-10 text-2xl font-bold">Apps and developer services</h2>
      <p className="mb-5 mt-2 text-text-1">Pricing pages reviewed individually. Signup and usage haven’t been tested.</p>
      <ul className={grid}>
        {plans.items.map((plan, i) => (
          <li key={plan.name} className={card}>
            <p className={plan.access === "Needs verification" ? "text-warning" : "text-accent"}>{plan.access}</p>
            <h3 className="my-2 text-xl font-bold">{plan.name}</h3>
            <p>{plan.detail}</p>
            <p className="mt-4 break-all font-mono text-xs text-text-1">{plan.source.slice(8)}</p>
            <p className="text-xs text-text-1">Reviewed {checked.format(new Date(plan.checked ?? plans.checked))} UTC</p>
            {pricing[i] ? <details className="mt-3 text-sm">
              <summary className={pricing[i].status === "Matches baseline" ? "text-accent" : "text-warning"}>
                {pricing[i].status}
              </summary>
              <p>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(pricing[i].asOf))} UTC</p>
              <p className="break-words">{pricing[i].excerpt}</p>
            </details> : <p>Pricing snapshot unavailable. Run <code>pnpm ingest --pricing</code>.</p>}
            <Decision identity={planKeys[i]} name={plan.name} eligible={pricing[i]?.status === "Matches baseline" && plan.access !== "Needs verification"} />
          </li>
        ))}
      </ul>
      <h2 className="mt-10 text-2xl font-bold">Models on OpenRouter</h2>
      <p className="mb-5 mt-2 text-text-1">Saved candidates from the model review. Check current pricing, shared limits and license terms before use.</p>
      <ul className={grid}>
        {reviewed.map((model, i) => (
          <li key={model.slug} className={card}>
            <h3 className="text-xl font-bold">{model.name}</h3>
            <p className="mt-2 break-all font-mono text-sm text-accent">{model.route}</p>
            <p className="mt-4 break-all text-sm text-text-1">huggingface.co/{model.hubId}</p>
            <Decision identity={modelKeys[i]} name={model.name} />
          </li>
        ))}
      </ul>
      {children}
    </main>
  );
}
