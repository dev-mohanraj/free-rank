"use client";

import type { PAID_TOOLS } from "@/lib/subscriptions";
import Link from "next/link";
import { useMemo, useState } from "react";

export type CalculatorEntity = {
  slug: string;
  name: string;
  categoryName: string;
  license: string | null;
  hostingType: "downloadable" | "cloud-only" | "inbuilt" | null;
  updatedAt: string;
};

type CustomTool = {
  id: string;
  name: string;
  category: "custom";
  monthlyPrice: number;
  candidateSlugs: string[];
};

type HostingPreference = "any" | "local" | "cloud";

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(value));
}

type PlannerProps = {
  entities: CalculatorEntity[];
  subscriptions: typeof PAID_TOOLS;
  initialQuery: Record<string, string | string[] | undefined>;
  isMock: boolean;
};

export function CalculatorClient({ entities, subscriptions, initialQuery, isMock }: PlannerProps) {
  const requested = typeof initialQuery.tools === "string" ? initialQuery.tools.split(",") : [];
  const initialIds = subscriptions.filter((tool) => requested.includes(tool.id)).map((tool) => tool.id);
  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);
  const [priceOverrides, setPriceOverrides] = useState<Record<string, string>>({});
  const [customTools, setCustomTools] = useState<CustomTool[]>([]);
  const [customName, setCustomName] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [hostingPreference, setHostingPreference] = useState<HostingPreference>(
    initialQuery.hosting === "local" || initialQuery.hosting === "cloud" ? initialQuery.hosting : "any"
  );
  const [commercialIntent, setCommercialIntent] = useState(initialQuery.commercial === "1");
  const [step, setStep] = useState<1 | 2 | 3>(initialIds.length ? 3 : 1);
  const [shareStatus, setShareStatus] = useState("");

  const allTools = useMemo(() => [...subscriptions, ...customTools], [subscriptions, customTools]);
  const selectedTools = allTools.filter((tool) => selectedIds.includes(tool.id));

  const matches = useMemo(() => {
    const entityBySlug = new Map(entities.map((entity) => [entity.slug, entity]));
    return selectedTools.map((tool) => {
      const candidates = tool.candidateSlugs
        .map((slug) => entityBySlug.get(slug))
        .filter((entity): entity is CalculatorEntity => Boolean(entity))
        .filter((entity) => hostingPreference === "any" || (hostingPreference === "local" ? entity.hostingType === "downloadable" : entity.hostingType === "cloud-only"));
      return { tool, candidates };
    });
  }, [entities, hostingPreference, selectedTools]);

  function priceFor(tool: {id: string; monthlyPrice: number}) {
    const raw = priceOverrides[tool.id] ?? (isMock || tool.id.startsWith("custom-") ? tool.monthlyPrice : "");
    const amount = Number(raw);
    return Number.isFinite(amount) && amount >= 0 ? amount : 0;
  }

  const monthlySpend = selectedTools.reduce((total, tool) => total + priceFor(tool), 0);
  // The current catalog has no verified commercial-use evidence.
  const matchedSpend = commercialIntent ? 0 : matches.reduce((total, match) => total + (match.candidates.length > 0 ? priceFor(match.tool) : 0), 0);
  const unmatchedSpend = Math.max(monthlySpend - matchedSpend, 0);
  const hasSelection = selectedTools.length > 0;

  function toggleTool(id: string) {
    setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
    setStep(2);
  }

  function addCustomTool(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = customName.trim();
    const price = Number(customPrice);
    if (!name || !Number.isFinite(price) || price < 0) return;
    const id = `custom-${crypto.randomUUID()}`;
    setCustomTools((current) => [...current, { id, name, category: "custom", monthlyPrice: price, candidateSlugs: [] }]);
    setSelectedIds((current) => [...current, id]);
    setCustomName("");
    setCustomPrice("");
    setStep(2);
  }

  function resetCalculator() {
    setSelectedIds([]);
    setPriceOverrides({});
    setCustomTools([]);
    setHostingPreference("any");
    setCommercialIntent(false);
    setStep(1);
    setShareStatus("");
  }

  async function copyShareLink() {
    const url = new URL("/calculator", window.location.origin);
    const publicIds = selectedIds.filter((id) => !id.startsWith("custom-"));
    if (publicIds.length) url.searchParams.set("tools", publicIds.join(","));
    if (commercialIntent) url.searchParams.set("commercial", "1");
    if (hostingPreference !== "any") url.searchParams.set("hosting", hostingPreference);
    try {
      await navigator.clipboard.writeText(url.toString());
      setShareStatus("Share link copied");
    } catch {
      setShareStatus(url.toString());
    }
  }

  return (
    <div className="calculator-flow">
      <div className="calculator-progress" aria-label={`Calculator step ${step} of 3`}>
        {["Current spend", "Your constraints", "Review matches"].map((label, index) => {
          const itemStep = (index + 1) as 1 | 2 | 3;
          return <span key={label} className={itemStep <= step ? "calculator-progress-item is-active" : "calculator-progress-item"}><b>{itemStep}</b>{label}</span>;
        })}
      </div>

      <section className="calculator-panel" aria-labelledby="spend-heading">
        <div className="calculator-panel-heading">
          <div><p className="eyebrow">Step 1</p><h2 id="spend-heading">What do you pay for today?</h2><p className="supporting-copy">Select subscriptions or add a custom monthly price. {isMock ? "Default prices are illustrative. Edit them to match your bill." : "Enter your monthly costs to estimate savings."}</p></div>
          {hasSelection && <span className="calculator-count" aria-live="polite">{selectedTools.length} selected</span>}
        </div>
        <div className="calculator-tool-grid">
          {subscriptions.map((tool) => {
            const selected = selectedIds.includes(tool.id);
            return <label key={tool.id} className={`calculator-tool ${selected ? "is-selected" : ""}`}><input type="checkbox" checked={selected} onChange={() => toggleTool(tool.id)} /><span className="calculator-tool-copy"><strong>{tool.name}</strong><small>{tool.category}</small></span><span className="calculator-tool-price">{isMock || priceOverrides[tool.id] ? formatMoney(priceFor(tool)) : "Enter cost"}<small>/mo</small></span></label>;
          })}
        </div>
        {selectedTools.filter((tool) => !tool.id.startsWith("custom-")).length > 0 && <div className="calculator-edit-list"><p className="eyebrow">Adjust the price you actually pay</p>{selectedTools.filter((tool) => !tool.id.startsWith("custom-")).map((tool) => <label key={tool.id} className="calculator-price-field"><span>{tool.name}</span><span className="calculator-input-prefix"><span>$</span><input type="number" min="0" step="0.01" value={priceOverrides[tool.id] ?? (isMock ? tool.monthlyPrice : "")} onChange={(event) => setPriceOverrides((current) => ({ ...current, [tool.id]: event.target.value }))} aria-label={`${tool.name} monthly price`} /><span>/mo</span></span></label>)}</div>}
        <form className="calculator-custom-form" onSubmit={addCustomTool}><label><span>Another subscription</span><input value={customName} onChange={(event) => setCustomName(event.target.value)} placeholder="e.g. Descript" /></label><label><span>Monthly price</span><span className="calculator-input-prefix"><span>$</span><input type="number" min="0" step="0.01" value={customPrice} onChange={(event) => setCustomPrice(event.target.value)} placeholder="0" aria-label="Custom monthly price" /><span>/mo</span></span></label><button type="submit" className="button button-secondary">Add</button></form>
      </section>

      <section className={`calculator-panel ${!hasSelection ? "is-muted" : ""}`} aria-labelledby="constraints-heading"><div className="calculator-panel-heading"><div><p className="eyebrow">Step 2</p><h2 id="constraints-heading">What matters for the replacement?</h2><p className="supporting-copy">Optional. We only use constraints that change which catalog matches we show.</p></div></div><fieldset className="calculator-options" disabled={!hasSelection}><legend className="sr-only">Replacement constraints</legend><div className="calculator-option-group"><span className="calculator-option-label">Hosting</span><div className="calculator-option-buttons">{(["any", "local", "cloud"] as const).map((option) => <button key={option} type="button" className={hostingPreference === option ? "option-button is-selected" : "option-button"} onClick={() => setHostingPreference(option)} aria-pressed={hostingPreference === option}>{option === "any" ? "Any hosting" : option === "local" ? "Run it locally" : "Cloud is fine"}</button>)}</div></div><label className="calculator-check-option"><input type="checkbox" checked={commercialIntent} onChange={(event) => setCommercialIntent(event.target.checked)} /><span><strong>Commercial use matters</strong><small>We will flag that rights need a source check before you switch.</small></span></label></fieldset><button type="button" className="button button-primary" disabled={!hasSelection} onClick={() => setStep(3)}>Review free matches <span aria-hidden="true">→</span></button></section>

      <section className={`calculator-results ${step < 3 ? "is-hidden" : ""}`} aria-labelledby="results-heading" aria-live="polite"><div className="calculator-results-heading"><div><p className="eyebrow">Step 3</p><h2 id="results-heading">Your replacement plan</h2><p className="supporting-copy">Review each entry’s limits before switching. Shared links omit custom subscriptions and edited prices.</p></div><button type="button" className="button button-secondary" onClick={copyShareLink}>Copy share link</button></div><div className="calculator-summary-grid"><div className="calculator-summary-card"><span>Current spend</span><strong>{formatMoney(monthlySpend)}<small>/mo</small></strong><em>{formatMoney(monthlySpend * 12)} per year</em></div><div className="calculator-summary-card is-accent"><span>Potentially replaceable</span><strong>{formatMoney(matchedSpend)}<small>/mo</small></strong><em>{formatMoney(matchedSpend * 12)} potential annual savings</em></div><div className="calculator-summary-card"><span>Not yet matched</span><strong>{formatMoney(unmatchedSpend)}<small>/mo</small></strong><em>Needs a verified catalog match</em></div></div>{shareStatus && <p className="calculator-status" role="status">{shareStatus}</p>}<div className="calculator-match-list">{matches.map(({ tool, candidates }) => <article key={tool.id} className="calculator-match-group"><div className="calculator-match-heading"><div><h3>{tool.name}</h3><p>{formatMoney(priceFor(tool))}/mo selected · {tool.category}</p></div><span className={candidates.length ? "match-status is-match" : "match-status"}>{candidates.length ? commercialIntent ? "Rights unverified" : "Catalog matches" : "No verified match"}</span></div>{candidates.length ? <div className="calculator-match-cards">{candidates.slice(0, 3).map((entity) => <article key={entity.slug} className="calculator-match-card"><div className="calculator-match-card-top"><div><p className="eyebrow">{entity.categoryName}</p><h4>{entity.name}</h4></div></div><dl><div><dt>License</dt><dd>{entity.license ?? "—"}</dd></div><div><dt>Hosting</dt><dd>{entity.hostingType === "downloadable" ? "Downloadable" : entity.hostingType === "cloud-only" ? "Cloud" : entity.hostingType === "inbuilt" ? "Inbuilt" : "Unknown"}</dd></div><div><dt>Catalog updated</dt><dd>{formatDate(entity.updatedAt)}</dd></div></dl><p className="match-note">{commercialIntent ? "Commercial rights are unverified. Excluded from potential savings." : "Check limits and rights on the detail page before switching."}</p><Link href={`/models/${entity.slug}`} className="button button-secondary">Review details</Link></article>)}</div> : <div className="calculator-no-match"><strong>No verified catalog match yet.</strong><p>Keep this subscription in the unmatched total, or browse the directory for a new option. We will not treat unknown data as zero cost.</p><Link href="/leaderboard" className="link">Browse the leaderboard →</Link></div>}</article>)}</div><button type="button" className="button button-quiet" onClick={resetCalculator}>Start over</button></section>

      {!hasSelection && <div className="calculator-empty" role="status"><strong>Select a subscription to see a replacement plan.</strong><p>Your results stay in this browser. No account or email is required.</p></div>}
    </div>
  );
}
