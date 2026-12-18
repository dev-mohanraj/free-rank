import { getRepository } from "@/lib/repo/factory";
import { pricingSnapshot } from "./pricing";
import { adminConfig } from "@/lib/admin";
import Link from "next/link";
import { geminiEnabled } from "./gemini";
import { Scout } from "./Scout";
import { Monetization } from "./Monetization";
import { assistantPlan, catalogDesk } from "@/db/publication";
import { sections } from "@/lib/publication";
import { EntryEditor, EntryControls, button, primary, field, revision } from "./EntryEditor";
import { findLead } from "./leads";
import { DiscoveryQueue } from "./DiscoveryQueue";
import { currentAdmin } from "./admin-auth";
import { candidates } from "./admin-candidates";
import { manage, signIn, signOut } from "./admin-actions";

import { RefreshMonitor } from "./RefreshMonitor";
import dynamic from "next/dynamic";

const HistoryCharts = dynamic(() => import("@/components/details/HistoryCharts").then(module => module.HistoryCharts));
const views = {
  assistant: "Scout assistant", monetization: "Monetization", monitor: "Refresh status",
  queue: "Review queue", all: "All listings", tool: "Tools", model: "Models", published: "Published", archive: "Archive",
  discovery: "Discovery", pricing: "Pricing monitor", categories: "Categories", history: "Ranking history", audit: "Audit log", settings: "Settings",
};
const groups = [
  { title: "Catalog", keys: ["queue", "all", "tool", "model", "published", "archive"] },
  { title: "Research", keys: ["discovery", "pricing", "categories"] },
  { title: "Operations", keys: ["assistant", "monetization", "monitor", "history", "audit", "settings"] },
] as const;
const states = ["Pending", "Held", "Approved", "Published", "Archived"];
const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const number = new Intl.NumberFormat("en");

type Params = Record<string, string | string[] | undefined>;
export async function AdminDashboard({ params }: { params: Params }) {
  const read = (key: string) => typeof params[key] === "string" ? params[key].trim() : "";
  const error = read("error");
  if (!adminConfig()) return (
    <section className="content-section max-w-lg rounded-2xl border border-border-1 bg-surface-1 p-6">
      <h2>Administrator sign-in is not configured</h2>
      <p className="my-3 text-text-1">Shared review is locked. Configure Google sign-in, the administrator allowlist and the database before signing in.</p>
    </section>
  );
  const actor = await currentAdmin();
  if (!actor) return (
    <section className="content-section max-w-lg rounded-2xl border border-border-1 bg-surface-1 p-6">
      <h2>Sign in to review submissions</h2>
      <p className="my-3 text-text-1">Use a verified Google account on the FreeRank team list.</p>
      {error && <p role="alert" className="mb-4 text-warning">Sign-in failed or access was denied. Check your account and try again.</p>}
      <form action={signIn}><button className={primary}>Continue with Google</button></form>
    </section>
  );
  const { entries, recent } = await catalogDesk(await candidates());
  const editor = actor.role === "admin";
  const view = Object.hasOwn(views, read("view")) || ["edit", "new"].includes(read("view")) ? read("view") : "queue";
  const evidence = view === "pricing" ? await pricingSnapshot(true) : [];
  const category = read("category");
  const q = read("q");
  const status = read("status");
  const filtered = entries.filter(item => {
    if (view === "queue" && ["Published", "Archived"].includes(item.state)) return false;
    if (view === "published" && item.state !== "Published") return false;
    if (view === "archive" && item.state !== "Archived") return false;
    if (["model", "tool"].includes(view) && item.kind !== view) return false;
    if (view === "pricing" && (item.kind !== "tool" || !item.curated)) return false;
    if (category && item.category !== category) return false;
    if (status && item.state !== status) return false;
    return [item.slug, item.name, item.provider, item.category].some(value => value.toLowerCase().includes(q.toLowerCase()));
  });
  const last = Math.max(1, Math.ceil(filtered.length / 10));
  const page = Math.min(last, Math.max(1, Math.floor(Number(read("page"))) || 1));
  const href = (index: number) => "/admin?" + new URLSearchParams({ view, q, status, category, page: String(index) });
  const rows = filtered.slice((page - 1) * 10, page * 10);
  const bulk = editor && rows.some(item => item.state === "Pending" && item.eligible);
  const lead = view === "new" && editor ? await findLead(read("lead")) : undefined;
  const selected = entries.find(item => item.slug === read("slug"));
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="min-w-0 rounded-xl border border-border-1 bg-surface-1 p-3 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto">
        {editor && <Link className={primary + " mb-3 w-full"} href="/admin?view=new">+ New listing</Link>}
        <nav aria-label="Editorial navigation" className="space-y-4">
          {groups.map(group => <div key={group.title}>
            <h2 className="mb-1 px-2 text-xs font-semibold uppercase tracking-widest text-text-2">{group.title}</h2>
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
              {group.keys.filter(key => editor || !["assistant", "monetization"].includes(key)).map(key => <Link key={key} href={"/admin?view=" + key}
                aria-current={view === key ? "page" : undefined}
                className={"rounded-lg px-2 py-2 text-sm hover:bg-surface-2 " + (view === key ? "bg-accent-bg font-semibold text-accent" : "text-text-1")}>
                {views[key]}
              </Link>)}
            </div>
          </div>)}
        </nav>
        <div className="mt-4 border-t border-border-1 px-2 pt-3 text-sm">
          <strong>{editor ? "Administrator" : "Read only"}</strong>
          <p className="break-all text-xs text-text-1">{actor.email}</p>
          <form action={signOut}><button className="mt-2 text-accent">Sign out</button></form>
        </div>
      </aside>
      <div id="queue" className="min-w-0 scroll-mt-24 space-y-5">
        {error ? <p role="alert" className="text-warning">{error === "expired" ? "The discovery snapshot changed. Reopen the listing to review its latest evidence." : error === "conflict" ?
          "Listing changed or conflicts with an existing entry. Check the current state and provider before retrying." :
          "No changes saved. Check permissions, selection and required fields."}</p> :
          read("saved") && <p role="status" className="text-accent">Changes saved · {read("saved")}</p>}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {states.slice(0, 4).map(state => <Link key={state} className={"rounded-xl border bg-surface-1 p-4 hover:border-accent " +
            ((view === "published" ? state === "Published" : view === "queue" && status === state) ? "border-accent" : "border-border-1")}
            href={state === "Published" ? "/admin?view=published" : "/admin?status=" + state}>
            <span className="text-sm text-text-1">{state}</span>
            <strong className={"mt-1 block text-3xl tabular-nums " + (state === "Published" ? "text-success" :
              state === "Held" ? "text-warning" : state === "Approved" ? "text-accent" : "text-text-0")}>{number.format(entries.filter(item => item.state === state).length)}</strong>
          </Link>)}
        </div>
        {view === "assistant" || view === "monetization" ? !editor ? <p>Administrator access required.</p> :
          view === "assistant" ? <Scout hasGemini={geminiEnabled()} plan={await assistantPlan(entries)} /> : <Monetization provider={read("provider")} placement={read("placement")} /> :
        view === "new" || view === "edit" ? editor && (view === "new" ||
          (selected && !["Archived", "Published"].includes(selected.state))) ?
          view === "new" && read("lead") && !lead ?
            <p role="alert">This discovery snapshot is unavailable. <Link href="/admin?view=discovery">Return to discovery</Link></p> :
            <EntryEditor key={lead?.id ?? selected?.slug ?? "new"} item={view === "edit" ? selected : undefined} lead={lead} /> :
          <p>Only administrators can edit unpublished, active drafts.</p> :
        view === "discovery" ? <DiscoveryQueue params={params} entries={entries} admin canDraft={editor} /> :
        view === "settings" ? <section className="space-y-3">
          <h2 className="text-xl font-semibold">Access settings</h2>
          <p>Google sign-in · {editor ? "Administrator" : "Read only"}</p>
          <p className="text-sm text-text-1">Team access requires a verified Google email on the server allowlist. Sessions expire after eight hours.</p>
          <p className="text-sm text-text-1">Publication requires individual confirmation. No automatic publishing is enabled.</p>
        </section> :
        view === "monitor" ? <RefreshMonitor /> :
        view === "history" ? <RankingHistory slug={read("slug")} items={entries.filter(item => item.state === "Published")} /> :
        view === "audit" ? <section>
          <h2 className="text-xl font-semibold">Recent decisions</h2>
          {!recent.length && <p>No changes recorded yet.</p>}
          <ol className="divide-y divide-border-1">{recent.map(({ event, email }) =>
            <li key={event.id} className="py-3"><strong>{event.name} · {event.decision}</strong>
              <p className="break-all text-sm text-text-1">{email} · {date.format(event.createdAt)} UTC</p>
            </li>)}</ol>
        </section> : view === "categories" ? <section className="grid gap-3 sm:grid-cols-2">
          {Object.entries(sections).map(([slug, label]) => <Link key={slug} href={"/admin?view=all&category=" + slug}
            className="rounded-xl border border-border-1 p-4 hover:border-accent">
            <strong>{label}</strong>
            <p className="text-sm text-text-1">{number.format(entries.filter(item => item.category === slug).length)} listings</p>
          </Link>)}
        </section> : <>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-bold">{views[view as keyof typeof views]}</h2>
              {(status || q || category) && <Link className="text-sm" href={"/admin?view=" + view}>Clear filters</Link>}
            </div>
            <p className="text-sm text-text-1">Approval stays private. Publish individually after checking the evidence.</p>
          </div>
          <form className="grid min-w-0 items-end gap-2 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_auto]" action="/admin">
            <input type="hidden" name="view" value={view} />
            <input name="q" type="search" aria-label="Search listings" defaultValue={q}
              placeholder="Search by name, provider or category" className={field} />
            <select className={field} name="category" defaultValue={category} aria-label="Filter category">
              <option value="">All categories</option>
              {Object.entries(sections).map(([slug, label]) => <option key={slug} value={slug}>{label}</option>)}
            </select>
            <select className={field} name="status" defaultValue={status} aria-label="Filter status">
              <option value="">All statuses</option>
              {states.filter(state => view === "queue" ? !["Published", "Archived"].includes(state) : view === "published" ? state === "Published" : view === "archive" ? state === "Archived" : true).map(state => <option key={state}>{state}</option>)}
            </select>
            <button className={button}>Filter</button>
          </form>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-text-1">{number.format(filtered.length)} listings</span>
            {bulk && <form action={manage} id="bulk">
              <input type="hidden" name="back" value={href(page)} />
              <button className={button} name="action" value="Approved">Approve selected</button>
            </form>}
          </div>
          {!rows.length && <p className="rounded-xl border border-border-1 p-5">No listings here yet.</p>}
          <ul className="space-y-3">
            {rows.map(item => <li key={item.identity} className="rounded-2xl border border-border-1 bg-surface-1 p-5">
              <div className="flex flex-wrap items-center gap-3">
                {bulk && item.state === "Pending" && item.eligible && <input form="bulk" type="checkbox"
                  name="selection" value={revision(item)} aria-label={"Select " + item.name} />}
                <h3 className="min-w-0 break-words text-lg font-semibold">{item.name}</h3>
                <span className={"ml-auto rounded-full bg-surface-3 px-3 py-1 text-xs font-semibold " +
                  (item.state === "Held" ? "text-warning" : "text-accent")}>{item.state}</span>
              </div>
              <p className="mt-1 text-sm text-text-1">{item.kind} · {item.provider} · {sections[item.category]} ·
                <span className={item.eligible ? "" : "text-warning"}> {item.status}</span></p>
              <p className="mt-3 break-words text-sm">{item.details}</p>
              <p className="mb-3 break-all font-mono text-xs text-text-1">{item.source}</p>
              {item.discovery && <p className="mb-3 break-all text-xs text-text-1">
                Discovered via {item.discovery.source} · {date.format(new Date(item.discovery.asOf))} UTC · {item.discovery.route}
              </p>}
              {evidence.filter(check => check.sourceUrl === item.source).map(check => (
                <details key={check.source} className="mb-3 text-sm text-text-1">
                  <summary>Pricing check · {date.format(new Date(check.asOf))} UTC</summary>
                  <p className="mt-2 break-words">{check.excerpt || "No readable pricing text."}</p>
                </details>
              ))}
              {editor && <EntryControls item={item} back={href(page)} />}
            </li>)}
          </ul>
          {last > 1 && <nav aria-label="Review pages" className="flex gap-4 text-sm">
            {page > 1 && <Link className="text-accent" href={href(page - 1)}>Previous</Link>}
            {number.format(page)} / {number.format(last)}
            {page < last && <Link className="text-accent" href={href(page + 1)}>Next</Link>}
          </nav>}
        </>}
      </div>
    </div>
  );
}

async function RankingHistory({ slug, items }: { slug: string; items: { slug: string; name: string }[] }) {
  const repo = getRepository();
  const item = items.find(entry => entry.slug === slug) ?? items[0];
  const entity = item && await repo.getEntityBySlug(item.slug);
  const history = entity?.isPublished ? await repo.getMetricsDaily(entity.id, 30) : [];
  return <section className="space-y-4">
    <h2 className="text-xl font-semibold">Ranking history</h2>
    {item && <form className="flex flex-wrap gap-3" action="/admin">
      <input type="hidden" name="view" value="history" />
      <select className={field} name="slug" aria-label="Published listing" defaultValue={item.slug}>
        {items.map(row => <option key={row.slug} value={row.slug}>{row.name}</option>)}
      </select>
      <button className={button}>Show history</button>
    </form>}
    {!history.length && <p className="text-text-1">{item ? "No daily snapshots for this listing yet." : "Publish a listing to track its daily rank."}</p>}
    <HistoryCharts rows={history.filter(row => row.source && row.sourceUrl)} />
    {history.filter(row => row.source && row.sourceUrl).map(row =>
      <div className="border-b border-border-1 pb-3" key={row.id}>
        <p>{date.format(row.date)} UTC · Rank #{number.format(row.rank)} · Free Score {number.format(row.freeScore)}</p>
        <p className="break-all text-sm text-text-1">{row.source} · {row.sourceUrl}</p>
      </div>)}
  </section>;
}
