"use client";

import { useState } from "react";

export function PasskeyButton({ register = false }: { register?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");

  async function run() {
    if (busy) return;
    if (!window.isSecureContext || !window.PublicKeyCredential) {
      setMessage("Passkeys aren’t supported here. Use Google sign-in.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const [{ createAuthClient }, { passkeyClient }] = await Promise.all([
        import("better-auth/client"), import("@better-auth/passkey/client"),
      ]);
      const client = createAuthClient({ baseURL: window.location.origin, plugins: [passkeyClient()] });
      const result = register
        ? await client.passkey.addPasskey({ name: name.trim() || "My passkey" })
        : await client.signIn.passkey();
      if (result.error || !result.data) throw new Error();
      window.location.assign(register ? "/admin?view=settings" : "/admin");
    } catch {
      setBusy(false);
      setMessage(register ? "Passkey wasn’t added. Sign in again and retry within five minutes." :
        "Passkey sign-in didn’t finish. Try again or use Google.");
    }
  }

  return <div className="my-3 space-y-2">
    {register && <label className="grid max-w-sm gap-1">Passkey name
      <input className="form-field" placeholder="My laptop" maxLength={64} value={name}
        onChange={event => setName(event.target.value)} disabled={busy} />
    </label>}
    <button type="button" className="button button-secondary" onClick={run} disabled={busy}>
      {busy ? "Waiting for your device…" : register ? "Add passkey" : "Sign in with a passkey"}
    </button>
    {message && <p className="text-sm text-warning" role="alert">{message}</p>}
  </div>;
}
