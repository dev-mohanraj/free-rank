"use client";

import { useState } from "react";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const number = new Intl.NumberFormat("en-US");
const inputs = [
  ["views", "Monthly pageviews with ads", 1],
  ["rpm", "Page RPM in USD", 0.01],
  ["cost", "Monthly costs in USD", 0.01],
] as const;

export function RevenueEstimate() {
  const [values, setValues] = useState({ views: "", rpm: "", cost: "" });
  const valid = inputs.every(([key]) => values[key] !== "" && Number.isFinite(Number(values[key])) && Number(values[key]) >= 0);
  const views = Number(values.views);
  const rpm = Number(values.rpm);
  const cost = Number(values.cost);
  const revenue = views * rpm / 1000;
  const required = Math.ceil(cost * 1000 / rpm);
  return <section className="space-y-3 rounded-xl border border-border-1 bg-surface-1 p-5">
    <h3 className="text-lg font-semibold">Estimate monthly revenue</h3>
    <p className="text-sm text-text-1">Use your own assumptions. Page RPM is earnings per 1,000 pageviews. This estimate uses no live earnings data.</p>
    <div className="grid gap-3 md:grid-cols-3">
      {inputs.map(([key, label, step]) => <label key={key} className="grid min-w-0 content-end gap-1 text-sm">
        {label}
        <input type="number" min="0" step={step} className="form-field w-full min-w-0"
          value={values[key]} onChange={event => setValues({ ...values, [key]: event.target.value })}/>
      </label>)}
    </div>
    <div role="status" className="rounded-lg bg-accent-bg p-4 text-sm text-accent">
      {valid && Number.isSafeInteger(views) && Number.isFinite(revenue) && Number.isSafeInteger(required) && rpm > 0 ?
        <dl className="grid gap-3 sm:grid-cols-3">
          {[["Gross", usd.format(revenue)], ["After costs", usd.format(revenue - cost)],
            ["Break-even views", number.format(required)]].map(([label, value]) =>
            <div key={label}><dt>{label}</dt><dd className="wrap-anywhere text-lg font-semibold tabular-nums">{value}</dd></div>)}
        </dl> : "Enter whole pageviews, a positive RPM and costs of zero or more."}
    </div>
  </section>;
}
