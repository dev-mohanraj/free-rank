import Link from "next/link";
import type { DeskItem } from "@/db/publication";
import { sections } from "@/lib/publication";
import type { Lead } from "./leads";
import { manage } from "./admin-actions";

export const field = "min-w-0 rounded-lg border border-border-1 bg-surface-0 px-3 py-2 text-sm text-text-0";
export const button = "rounded-lg border border-border-1 bg-surface-1 px-3 py-2 text-sm font-medium hover:border-accent";
export const primary = "rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-on-accent";
export const revision = (item: DeskItem) => item.identity + ":" + item.previousId;

export function EntryEditor({ item, lead }: { item?: DeskItem; lead?: Lead }) {
  const fixed = item?.curated;
  return <form action={manage} className="space-y-5 rounded-xl border border-border-1 bg-surface-1 p-5">
    <h2 className="text-xl font-semibold">{item ? "Edit draft" : "New listing"}</h2>
    <p className="text-sm text-text-1">Save a draft for review. Editing clears approval. The slug and listing type are permanent.</p>
    {lead && <aside className="space-y-2 rounded-lg border border-border-1 bg-surface-0 p-4 text-sm">
      <input type="hidden" name="lead" value={lead.id} />
      <strong className="text-accent">{lead.source} · Discovery evidence</strong>
      <p className="break-all font-mono">{lead.detail}</p>
      <p className="break-all text-text-1">{lead.evidence.sourceUrl} · {new Intl.DateTimeFormat("en", {
        dateStyle: "medium", timeStyle: "short", timeZone: "UTC",
      }).format(new Date(lead.evidence.asOf))} UTC</p>
      <p>{lead.source === "Ollama" ? "Check which tags can run locally and review the license." :
        "This route listed zero costs. Check the provider’s plan for subscriptions and limits."} Add the official evidence below.</p>
    </aside>}
    {item && <input type="hidden" name="selection" value={revision(item)} />}
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-1">Name<input className={field} name="name" required maxLength={256} defaultValue={item?.name ?? lead?.name} /></label>
      <label className="grid gap-1">Slug<input className={field} name="slug" required readOnly={!!item} pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={128} placeholder="my-tool" defaultValue={item?.slug ?? lead?.slug} /></label>
      <label className="grid gap-1">Type<select className={field} name="kind" defaultValue={item?.kind ?? (lead ? "model" : "tool")}>
        {["tool","model"].filter(kind => lead ? kind === "model" : !item || item.kind === kind).map(kind => <option key={kind}>{kind}</option>)}
      </select></label>
      <label className="grid gap-1">Category<select className={field} name="category" required defaultValue={item?.category ?? ""}>
        <option value="" disabled>Choose category</option>
        {Object.entries(sections).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select></label>
      <label className="grid gap-1">Provider<input className={field} name="provider" required readOnly={fixed} maxLength={128} defaultValue={item?.provider ?? lead?.provider} /></label>
      <label className="grid gap-1">Provider slug<input className={field} name="providerSlug" required readOnly={fixed} maxLength={64} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={item?.providerSlug ?? lead?.providerSlug} /></label>
      <label className="grid gap-1">Hosting<select className={field} name="hosting" required defaultValue={item?.hosting ?? ""}>
        <option value="" disabled>Choose hosting</option>
        {["cloud-only","downloadable","inbuilt"].filter(h => !fixed || item?.hosting === h).map(h => <option key={h}>{h}</option>)}
      </select></label>
      <label className="grid gap-1">License (optional)<input className={field} name="license" readOnly={fixed} maxLength={128} defaultValue={item?.license} /></label>
      <label className="grid gap-1">Website<input className={field} name="website" type="url" required pattern="https://.+" readOnly={fixed} defaultValue={item?.website ?? lead?.website} /></label>
      <label className="grid gap-1">Pricing or evidence URL<input className={field} name="source" type="url" required pattern="https://.+" readOnly={fixed} defaultValue={item?.source} /></label>
    </div>
    <label className="grid gap-1">Description and free plan limits<textarea className={field} name="details" rows={4} required maxLength={2000} defaultValue={item?.details} /></label>
    <div className="flex items-center gap-4"><button className={primary} name="action" value={item ? "Edited" : "Created"}>Save draft</button><Link href="/admin">Cancel</Link></div>
  </form>;
}

export function EntryControls({ item, back }: { item: DeskItem; back: string }) {
  const hidden = <><input type="hidden" name="selection" value={revision(item)} /><input type="hidden" name="back" value={back} /></>;
  if (item.state === "Published" || item.state === "Archived") return (
    <form action={manage} className="flex items-center gap-3">{hidden}
      {item.state === "Published" ? <>
        <Link href={"/models/" + item.slug} className="text-accent">View ↗</Link>
        <button className={button} name="action" value="Unpublished">Unpublish</button>
      </> : <button className={button} name="action" value="Restored">Restore to queue</button>}
    </form>
  );
  return <div className="grid gap-3">
    <form action={manage} className="flex flex-wrap items-center gap-2">{hidden}
      {item.eligible && item.state !== "Approved" && <button className={button + " text-accent"} name="action" value="Approved">Approve</button>}
      {item.state !== "Held" && <button className={button} name="action" value="Held">Hold</button>}
      {item.state !== "Pending" && <button className={button} name="action" value="Pending">Reset</button>}
      <Link className={button} href={"/admin?view=edit&slug=" + item.slug}>Edit</Link>
      <button className={button} name="action" value="Archived">Archive</button>
    </form>
    {item.state === "Approved" && item.eligible && <form action={manage} className="flex flex-wrap items-center gap-3">{hidden}
      <label className="flex gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" required />I verified the free offer</label>
      <button className={primary} name="action" value="Published">Publish</button>
    </form>}
  </div>;
}
