import { z } from "zod";
import tools from "@/data/reviewed-tools.json";
import models from "@/data/reviewed-models.json";
import { manifest } from "./review";

const plans = z.object({
  checked: z.string().date(),
  items: z.array(z.object({
    name: z.string().min(1),
    access: z.enum(["Free app plan", "Free API tier", "Needs verification"]),
    detail: z.string().min(1),
    source: z.string().url().startsWith("https://"),
  }).strict()).nonempty(),
}).strict().parse(tools);

const checked = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" })
  .format(new Date(plans.checked));
const grid = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";
const card = "min-w-0 rounded-xl border border-border-1 bg-surface-1 p-5";

export function CatalogPreview({ children }: { children: React.ReactNode }) {
  return (
    <main className="site-container py-12">
      <p className="font-mono text-sm uppercase tracking-widest text-accent">Local preview · Unpublished</p>
      <h1 className="mt-3 text-4xl font-bold">What can I use for free?</h1>
      <p className="mt-3 text-text-1">A free chat plan doesn’t guarantee free API access. These drafts have no scores or rankings.</p>
      <a className="mt-4 inline-block text-accent" href="#discovery">Browse discovery queue ↓</a>
      <h2 className="mt-10 text-2xl font-bold">Apps and developer services</h2>
      <p className="mb-5 mt-2 text-text-1">Pricing pages reviewed {checked} UTC. Signup and usage haven’t been tested.</p>
      <ul className={grid}>
        {plans.items.map(plan => (
          <li key={plan.name} className={card}>
            <p className={plan.access === "Needs verification" ? "text-warning" : "text-accent"}>{plan.access}</p>
            <h3 className="my-2 text-xl font-bold">{plan.name}</h3>
            <p>{plan.detail}</p>
            <p className="mt-4 break-all font-mono text-xs text-text-1">{plan.source.slice(8)}</p>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 text-2xl font-bold">Models on OpenRouter</h2>
      <p className="mb-5 mt-2 text-text-1">Saved candidates from the model review. Check current pricing, shared limits and license terms before use.</p>
      <ul className={grid}>
        {manifest.parse(models).map(model => (
          <li key={model.slug} className={card}>
            <h3 className="text-xl font-bold">{model.name}</h3>
            <p className="mt-2 break-all font-mono text-sm text-accent">{model.route}</p>
            <p className="mt-4 break-all text-sm text-text-1">huggingface.co/{model.hubId}</p>
          </li>
        ))}
      </ul>
      {children}
    </main>
  );
}
