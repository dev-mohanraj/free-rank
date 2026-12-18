import { securityOverview } from "@/db/admin-security";
import { PasskeyButton } from "./PasskeyButton";
import { revoke, signOut } from "./admin-actions";
import type { currentAdmin } from "./admin-auth";

const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "medium", timeZone: "UTC" });
const panel = "rounded-xl border border-border-1 bg-surface-1 p-5 space-y-3";

function Revoke({ id, kind }: { id: string; kind: "session" | "key" }) {
  return <form action={revoke} className="flex flex-wrap items-center gap-3">
    <input type="hidden" name="id" value={id} />
    <input type="hidden" name="kind" value={kind} />
    <label className="flex items-center gap-2">
      <input type="checkbox" name="confirm" value="yes" required />
      {kind === "key" ? "Also sign out all other sessions" : "Confirm sign-out"}
    </label>
    <button className="button button-secondary">{kind === "key" ? "Remove passkey" : "Revoke session"}</button>
  </form>;
}

export async function SecuritySettings({ actor }: { actor: NonNullable<Awaited<ReturnType<typeof currentAdmin>>> }) {
  const data = await securityOverview(actor.id).catch(() => null);
  if (!data) return <p role="alert">Security settings are temporarily unavailable. Please reload.</p>;
  return <div className="space-y-4">
    <h2 className="text-2xl font-bold">Account security</h2>
    <p className="text-sm text-text-1">Sessions last eight hours. You need a sign-in from the last five minutes to manage access or publish, withdraw, archive or restore a listing.</p>
    {!actor.fresh && <form className={panel} action={signOut}>
      <p>Sign in again to make sensitive changes. Return here after signing in.</p>
      <button className="button button-primary">Sign out to reauthenticate</button>
    </form>}
    <section className={panel}>
      <h3 className="text-lg font-bold">Passkeys</h3>
      <p className="text-sm text-text-1">Use your device PIN, fingerprint, face or security key. Google sign-in remains available for recovery.</p>
      {!data.keys.length && <p>No passkeys registered yet.</p>}
      {data.keys.map(key => <div key={key.id} className="space-y-2 border-t border-border-1 pt-3">
        <strong className="wrap-anywhere">{key.name || "Passkey"}</strong>
        <p className="text-sm text-text-1">Added {date.format(key.created)} UTC {key.synced && "· Backed up"}</p>
        {actor.fresh && <Revoke kind="key" id={key.id} />}
      </div>)}
      {actor.fresh && <PasskeyButton register />}
    </section>
    <section className={panel}>
      <h3 className="text-lg font-bold">Active sessions</h3>
      {data.sessions.map(row => <div key={row.id} className="space-y-2 border-t border-border-1 pt-3">
        <strong>{row.id === actor.sessionId ? "This session" : "Other session"}</strong>
        <p className="text-sm text-text-1">Started {date.format(row.created)} UTC · Expires {date.format(row.expires)} UTC</p>
        {actor.fresh && row.id !== actor.sessionId && <Revoke kind="session" id={row.id} />}
      </div>)}
    </section>
    <section className={panel}>
      <h3 className="text-lg font-bold">Recent security events</h3>
      {!data.events.length && <p>No recent events.</p>}
      {data.events.map(row => <div key={row.id} className="flex flex-wrap justify-between gap-2 text-sm">
        <span>{row.event}</span><time className="text-text-1">{date.format(row.created)} UTC</time>
      </div>)}
    </section>
  </div>;
}
