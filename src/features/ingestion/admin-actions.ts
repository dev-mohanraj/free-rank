"use server";

import { z } from "zod";
import { getRepository } from "@/lib/repo/factory";
import { catalogAnswer, geminiEnabled } from "./gemini";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { botRequest } from "@/lib/assistant";
import { approveWithAssistant, changeCatalog, EditorialConflict } from "@/db/publication";
import { changeSchema } from "@/lib/publication";
import { adminAuth, currentAdmin } from "./admin-auth";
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
  if (auth) await auth.api.signOut({ headers: await headers() });
  redirect("/admin");
}

export async function manage(form: FormData) {
  const actor = await currentAdmin();
  if (actor?.role !== "admin") redirect("/admin?error=access");
  const action = form.get("action");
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

export async function autoApprove(form: FormData) {
  const actor = await currentAdmin();
  if (actor?.role !== "admin") redirect("/admin?error=access");
  const target = "/admin?view=assistant";
  const input = botRequest.safeParse({
    scope: form.get("scope"), run: form.get("run"), identities: form.getAll("identity"),
  });
  if (!input.success) redirect(target + "&error=invalid");
  let count: number;
  try {
    count = await approveWithAssistant(await candidates(), input.data, actor.id);
  } catch (error) {
    if (error instanceof EditorialConflict) redirect(target + "&error=conflict");
    throw error;
  }
  redirect(target + "&saved=" + encodeURIComponent(count + " approved privately by Scout") + "#queue");
}

const publicQuestion = z.string().trim().min(1).max(500)
  .refine(text => !/(@|:\/\/|\b(?:AQ\.|AIza|sk-|npg_|Bearer\s)|[a-z0-9_-]{32,})/i.test(text));
let nextRequest = 0;

export async function askGemini(input: string) {
  const actor = await currentAdmin();
  if (actor?.role !== "admin") return "Administrator access required.";
  if (!geminiEnabled()) return "Gemini is off. Local review is available.";
  const parsed = publicQuestion.safeParse(input);
  if (!parsed.success) return "Ask a short public question without links, email addresses or credentials.";
  if (Date.now() < nextRequest) return "Please wait a few seconds before asking Gemini again.";
  nextRequest = Date.now() + 5000;
  try {
    return await catalogAnswer(parsed.data, await getRepository().getPublishedEntities());
  } catch {
    return "Gemini is unavailable. Try again later or use local review.";
  }
}
