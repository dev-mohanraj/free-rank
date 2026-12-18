"use client";

import Link from "next/link";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import type { BotRequest, reviewPlan } from "@/lib/assistant";
import { askGemini, autoApprove } from "./admin-actions";

function ApproveButton({ count }: { count: number }) {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="button button-primary">
    {pending ? "Checking evidence…" : "Auto-approve " + count + " privately"}
  </button>;
}

const prompts = ["Review all", "Check tools", "Check models", "Explain skips"];
export function Scout({ plan, hasGemini }: { hasGemini: boolean; plan: ReturnType<typeof reviewPlan> }) {
  const [prompt, setPrompt] = useState(prompts[0]);
  const scope: BotRequest["scope"] = /\bmodels?\b/i.test(prompt) ? "model" : /\btools?\b/i.test(prompt) ? "tool" : "all";
  const explain = /skip|why|block|issue/i.test(prompt);
  const understood = explain || /\b(review|check|approve|all|models?|tools?|pending|scan)\b/i.test(prompt);
  const rows = plan.rows.filter(item => scope === "all" || item.kind === scope);
  const ready = rows.filter(item => !item.reason).slice(0, 20);
  const skipped = rows.filter(item => item.reason);
  const shown = explain ? skipped : [...ready, ...skipped];
  return <section className="overflow-hidden rounded-2xl border border-border-1 bg-surface-1">
    <div className="flex items-center gap-3 border-b border-border-1 p-5">
      <svg viewBox="0 0 48 48" aria-hidden="true" className="size-12 shrink-0 text-accent">
        <rect x="3" y="10" width="42" height="32" rx="14" fill="currentColor"/>
        <path d="M24 10V4m-9 16v6m18-6v6m-14 6q5 4 10 0" stroke="var(--surface-1)" strokeWidth="3" strokeLinecap="round" fill="none"/>
      </svg>
      <div><h2 className="text-xl font-bold">Scout · Review assistant</h2>
        <p className="text-sm text-text-1">Local approval rules · {hasGemini ? "Gemini available" : "Local review only"}</p></div>
    </div>
    {hasGemini && <GeminiChat />}
    <div className="space-y-4 p-5">
      <h3 className="font-semibold">Private review queue</h3>
      <p>I check untouched, curated drafts against the latest refresh. I skip duplicates and leave held or edited listings to you.</p>
      {plan.started && <p className="text-xs text-text-1">Refresh started {new Intl.DateTimeFormat("en", {
        dateStyle: "medium", timeStyle: "short", timeZone: "UTC",
      }).format(new Date(plan.started))} UTC</p>}
      <div className="flex flex-wrap gap-2">{prompts.map(text => <button key={text} onClick={() => setPrompt(text)}
        aria-pressed={prompt === text} className="rounded-full border border-border-1 px-3 py-2 text-sm aria-pressed:bg-accent-bg aria-pressed:text-accent">{text}</button>)}</div>
      <p className="ml-auto w-fit max-w-full wrap-anywhere rounded-xl bg-accent-bg px-4 py-2 text-accent">{prompt}</p>
      <div aria-live="polite" className="text-sm font-semibold">
        {!understood ? "Try “Check models” or “Why were tools skipped?”" :
          !rows.length ? "Nothing pending in this group." : explain ? skipped.length + " need manual review." :
          ready.length + " ready in this batch · " + skipped.length + " need manual review"}
      </div>
      {understood && <ul className="max-h-80 divide-y divide-border-1 overflow-y-auto">
        {shown.map(row => <li key={row.identity} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
          <Link className="font-semibold hover:underline" href={"/admin?view=all&q=" + encodeURIComponent(row.slug) + "#queue"}>{row.name} ↗</Link>
          <span className={row.reason ? "text-text-1" : "text-success"}>{row.reason || "Ready · verified " + (row.kind === "tool" ? "plan" : "route and license")}</span>
        </li>)}
      </ul>}
      {understood && !explain && ready.length > 0 && <form action={autoApprove}>
        <input type="hidden" name="run" value={plan.run}/><input type="hidden" name="scope" value={scope}/>
        {ready.map(row => <input key={row.identity} type="hidden" name="identity" value={row.identity}/>)}
        <ApproveButton count={ready.length}/>
      </form>}
      <form className="flex gap-2" onSubmit={event => {
        event.preventDefault();
        const text = String(new FormData(event.currentTarget).get("prompt")).trim();
        if (text) setPrompt(text);
        event.currentTarget.reset();
      }}>
        <input name="prompt" className="form-field min-w-0 flex-1" maxLength={160} aria-label="Ask Scout" placeholder="Check tools or explain skips…" required/>
        <button className="button button-secondary">Ask</button>
      </form>
    </div>
  </section>;
}

function GeminiChat() {
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState("");
  return <section className="space-y-3 border-b border-border-1 bg-surface-0 p-5">
    <h3 className="font-semibold">Ask Gemini about the public catalog</h3>
    <p className="text-sm text-text-1" id="gemini-note">Google receives your question and up to 20 published listing summaries. Keep private details out. Answers are suggestions only.</p>
    <form className="flex flex-wrap items-end gap-2" onSubmit={async event => {
      event.preventDefault();
      if (busy) return;
      const question = String(new FormData(event.currentTarget).get("question") ?? "").trim();
      if (!question) return;
      setBusy(true);
      setAnswer("");
      try {
        setAnswer(await askGemini(question));
      } catch {
        setAnswer("Could not reach Scout. Try again or use local review.");
      } finally {
        setBusy(false);
      }
    }}>
      <textarea className="form-field min-w-0 flex-auto" rows={2} name="question" required maxLength={500}
        aria-label="Question for Gemini" aria-describedby="gemini-note" disabled={busy}
        placeholder="Which published tools help with coding?"/>
      <button className="button button-primary" disabled={busy}>{busy ? "Asking…" : "Ask Gemini"}</button>
    </form>
    <div role="status" className="whitespace-pre-wrap wrap-anywhere text-sm">{answer}</div>
  </section>;
}
