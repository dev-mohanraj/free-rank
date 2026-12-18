"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { changeCatalog, EditorialConflict } from "@/db/publication";
import { changeSchema } from "@/lib/publication";
import { recordSecurityEvent, revokeAccess } from "@/db/admin-security";
import { requiresRecentSignIn, revokeSchema } from "@/lib/admin";
import { adminAuth, currentAdmin, securityEnabled } from "./admin-auth";
import { findLead } from "./leads";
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
  const actor = securityEnabled && await currentAdmin();
  if (auth) await auth.api.signOut({ headers: await headers() });
  if (actor) await recordSecurityEvent(actor.id, "Signed out");
  redirect("/admin");
}

export async function revoke(form: FormData) {
  const actor = await currentAdmin();
  if (!securityEnabled || actor?.role !== "admin") redirect("/admin?error=access");
  if (!actor.fresh) redirect("/admin?view=settings&error=reauth");
  const request = revokeSchema.safeParse(Object.fromEntries(form));
  if (!request.success) redirect("/admin?view=settings&error=invalid");
  const ok = await revokeAccess(actor.id, actor.sessionId, request.data.kind, request.data.id);
  redirect(ok ? "/admin?view=settings&saved=Access+revoked" : "/admin?view=settings&error=invalid");
}

export async function manage(form: FormData) {
  const actor = await currentAdmin();
  if (actor?.role !== "admin") redirect("/admin?error=access");
  const action = form.get("action");
  if (securityEnabled && requiresRecentSignIn(action) && !actor.fresh) {
    await recordSecurityEvent(actor.id, "Recent sign-in required");
    redirect("/admin?view=settings&error=reauth");
  }
  const selections = form.getAll("selection").map(value => {
    const [identity, revision] = String(value).split(":");
    return { identity, previousId: Number(revision) };
  });
  const lead = form.has("lead") ? await findLead(String(form.get("lead"))) : undefined;
  if (form.has("lead") && !lead) redirect("/admin?view=discovery&error=expired");
  const parsed = changeSchema.safeParse({
    evidence: lead?.evidence,
    action, selections, draft: action === "Created" || action === "Edited" ? Object.fromEntries(form) : undefined,
  });
  if (!parsed.success || (action === "Published" && form.get("confirm") !== "yes")) redirect("/admin?error=invalid");
  try {
    await changeCatalog(await candidates(), parsed.data, actor.id);
  } catch (error) {
    if (error instanceof EditorialConflict) redirect("/admin?error=conflict");
    throw error;
  }
  if (action === "Published" || action === "Unpublished") revalidatePath("/", "layout");
  if (parsed.data.draft) {
    const query = new URLSearchParams({ view: "all", q: parsed.data.draft.slug, saved: parsed.data.action });
    redirect("/admin?" + query + "#queue");
  }
  const back = String(form.get("back") ?? "");
  const target = /^\/admin\?[a-zA-Z0-9%&=+_.~-]+$/.test(back) ? back : "/admin?view=queue";
  redirect(target + "&saved=" + parsed.data.action + "#queue");
}
