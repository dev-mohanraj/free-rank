"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { appendDecision } from "@/db/editorial";
import { decisionSchema } from "@/lib/admin";
import { adminAuth, currentAdmin } from "./admin-auth";
import { candidates } from "./admin-candidates";

export async function signIn() {
  const auth = adminAuth();
  if (!auth) redirect("/admin");
  const result = await auth.api.signInSocial({
    headers: await headers(),
    body: { provider: "google", callbackURL: "/admin", errorCallbackURL: "/admin?error=signin" },
  });
  redirect(result.url ?? "/admin?error=signin");
}

export async function signOut() {
  const auth = adminAuth();
  if (auth) await auth.api.signOut({ headers: await headers() });
  redirect("/admin");
}

export async function decide(form: FormData) {
  const actor = await currentAdmin();
  if (actor?.role !== "admin") redirect("/admin?error=access");
  const input = decisionSchema.safeParse(Object.fromEntries(form));
  if (!input.success) redirect("/admin?error=invalid");
  const item = (await candidates()).find(row => row.identity === input.data.identity);
  if (!item || (!item.eligible && input.data.decision === "Approved")) redirect("/admin?error=invalid");
  const saved = await appendDecision({ ...input.data, actorId: actor.id, name: item.name });
  redirect(saved ? "/admin?saved=1#queue" : "/admin?error=conflict");
}
