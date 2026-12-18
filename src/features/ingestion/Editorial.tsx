"use client";

import { useState, useSyncExternalStore } from "react";

const storageKey = "freerank.editorial.v1";
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(storageKey, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(storageKey, onChange);
  };
}

function snapshot() {
  try { return localStorage.getItem(storageKey) ?? "{}"; }
  catch { return ""; }
}

function useDecisions() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "{}");
  try {
    const data: unknown = JSON.parse(raw);
    if (data && typeof data === "object" && !Array.isArray(data)) {
      return new Map(Object.entries(data).filter(([, v]) => v === "Approved" || v === "Held"));
    }
  } catch { /* Preserve unreadable data for recovery. */ }
  return null;
}

export function Decision({ identity, name, eligible = true }: { identity: string; name: string; eligible?: boolean }) {
  const decisions = useDecisions();
  const [failed, setFailed] = useState(false);
  if (!decisions) return <p>Review storage unavailable</p>;
  return (
    <label className="mt-4 flex flex-wrap items-center gap-2 text-sm">
      Review
      <select aria-label={"Review " + name} className="rounded-lg border border-border-1 bg-surface-1 p-2"
        value={decisions.get(identity) ?? "Pending"} onChange={event => {
          const value = event.target.value;
          if (value === "Pending") decisions.delete(identity);
          else decisions.set(identity, value);
          try {
            localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(decisions)));
            window.dispatchEvent(new Event(storageKey));
            setFailed(false);
          } catch { setFailed(true); }
        }}>
        <option>Pending</option>
        <option>Held</option>
        {eligible && <option>Approved</option>}
      </select>
      {failed && <span role="alert">Couldn’t save decision.</span>}
    </label>
  );
}

export function EditorialSummary({ identities, modelKeys }: { identities: string[]; modelKeys: string[] }) {
  const decisions = useDecisions();
  const approved = identities.filter(key => decisions?.get(key) === "Approved");
  const held = identities.filter(key => decisions?.get(key) === "Held");
  const models = modelKeys.filter(key => approved.includes(key)).map(key => JSON.parse(key) as unknown);
  const number = new Intl.NumberFormat("en");
  return (
    <section className="mt-6 rounded-xl border border-border-1 bg-surface-1 p-5">
      <h2 className="text-xl font-bold">Editorial review</h2>
      <p className="my-2 font-mono text-sm">
        {number.format(identities.length - approved.length - held.length)} pending · {number.format(approved.length)} approved · {number.format(held.length)} held
      </p>
      <p className="text-sm text-text-1">Decisions stay in this browser. Only reviewed model identities can be exported for draft staging. Nothing here publishes a listing.</p>
      {!!models.length && <a className="mt-3 inline-block text-accent" download="approved-models.json"
        href={"data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(models, null, 2))}>
        Export approved models ({number.format(models.length)})
      </a>}
    </section>
  );
}
