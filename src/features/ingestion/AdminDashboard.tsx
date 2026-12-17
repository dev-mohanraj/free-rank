import { adminConfig } from "@/lib/admin";
import { reviewHistory } from "@/db/editorial";
import { currentAdmin } from "./admin-auth";
import { candidates } from "./admin-candidates";
import { decide, signIn, signOut } from "./admin-actions";

const button = "rounded-lg border border-border-1 bg-surface-1 px-4 py-2 text-accent hover:underline";
const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const number = new Intl.NumberFormat("en");

export async function AdminDashboard({ error, saved }: { error?: string; saved?: string }) {
  if (!adminConfig()) return (
    <section className="content-section">
      <h2>Administrator sign-in is not configured</h2>
      <p className="my-3 text-text-1">Shared review is locked. Configure Google sign-in, the administrator allowlist and the database before signing in.</p>
    </section>
  );
  const actor = await currentAdmin();
  if (!actor) return (
    <section className="content-section">
      <h2>Sign in to review submissions</h2>
      <p className="my-3 text-text-1">Use a verified Google account on the FreeRank team list.</p>
      {error && <p role="alert" className="mb-4 text-warning">Sign-in failed or access was denied. Check your account and try again.</p>}
      <form action={signIn}><button className={button}>Continue with Google</button></form>
    </section>
  );
  const items = await candidates();
  const { latest, recent } = await reviewHistory(items.map(item => item.identity));
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="break-all">{actor.email} · {actor.role === "admin" ? "Administrator" : "Read only"}</p>
        <form action={signOut}><button className={button}>Sign out</button></form>
      </div>
      <section id="queue" className="content-section scroll-mt-24">
        <h2>Shared review queue</h2>
        <p className="my-3 text-text-1">Approvals record an editorial decision. Publication is separate.</p>
        {error ? <p role="alert" className="my-3 text-warning">{error === "conflict" ?
          "Another editor saved a decision first. Check the latest status before retrying." :
          "Decision rejected. Check access and current evidence."}</p> :
          saved === "1" && <p role="status" className="my-3 text-accent">Decision saved</p>}
        <div className="my-5 grid grid-cols-3 gap-2">
          {["Pending", "Held", "Approved"].map(status => (
            <div className="rounded-xl border border-border-1 p-3 text-sm" key={status}>
              {status}
              <strong className="block text-2xl">{number.format(items.filter(item =>
                (latest.get(item.identity)?.decision ?? "Pending") === status).length)}</strong>
            </div>
          ))}
        </div>
        <ul className="divide-y divide-border-1">
          {items.map(item => {
            const last = latest.get(item.identity);
            const status = last?.decision ?? "Pending";
            return <li className="grid gap-3 py-5 md:grid-cols-2" key={item.identity}>
              <div className="min-w-0">
                <p className="text-sm text-text-1">{item.kind} · {item.status}</p>
                <h3 className="text-xl font-bold">{item.name}</h3>
                <p className="break-all text-sm">{item.details}</p>
                <p className="break-all text-sm text-text-1">{item.source}</p>
              </div>
              {actor.role === "admin" ?
                <form action={decide} className="flex flex-wrap items-center gap-3 md:justify-end">
                  <input type="hidden" name="identity" value={item.identity} />
                  <input type="hidden" name="previousId" value={last?.id ?? 0} />
                  <select className="rounded-lg border border-border-1 bg-surface-1 p-2" aria-label={"Review " + item.name}
                    name="decision" defaultValue={status} key={last?.id ?? 0}>
                    <option>Pending</option><option>Held</option>{item.eligible && <option>Approved</option>}
                  </select>
                  <button className={button} aria-label={"Save " + item.name}>Save</button>
                </form> : <p>{status}</p>}
            </li>;
          })}
        </ul>
      </section>
      <section className="content-section">
        <h2>Recent decisions</h2>
        {!recent.length && <p className="my-3 text-text-1">Your team hasn’t recorded any decisions yet.</p>}
        <ol className="divide-y divide-border-1">
          {recent.map(({ event, email }) => (
            <li className="py-3" key={event.id}>
              <strong>{event.name} · {event.decision}</strong>
              <p className="break-all text-sm text-text-1">{email} · {date.format(event.createdAt)} UTC</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
