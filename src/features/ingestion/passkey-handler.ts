import { z } from "zod";
import { recordSecurityEvent } from "@/db/admin-security";
import { adminAuth, currentAdmin, securityEnabled } from "./admin-auth";

const verification = z.object({
  response: z.record(z.string(), z.unknown()),
  name: z.string().trim().min(1).max(64).optional(),
}).strict();

function deny(status = 403) {
  return Response.json({ message: "Passkey request unavailable" }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function handlePasskey(request: Request) {
  const auth = securityEnabled && adminAuth();
  if (!auth) return deny(404);
  const url = new URL(request.url);
  const path = url.pathname;
  const registering = path === "/api/auth/passkey/generate-register-options" || path === "/api/auth/passkey/verify-registration";
  const post = request.method === "POST";
  const valid = post ? ["/api/auth/passkey/verify-registration", "/api/auth/passkey/verify-authentication"] :
    ["/api/auth/passkey/generate-register-options", "/api/auth/passkey/generate-authenticate-options"];
  if (!valid.includes(path)) return deny(404);
  const origin = process.env.BETTER_AUTH_URL;
  if (post ? request.headers.get("origin") !== origin : request.headers.get("sec-fetch-site") !== "same-origin") return deny();
  const actor = await currentAdmin();
  if (registering && (actor?.role !== "admin" || !actor.fresh)) return deny();
  if (!registering && actor) return deny();
  if (post) {
    if (!request.headers.get("content-type")?.startsWith("application/json")) return deny(415);
    const body = verification.safeParse(await request.clone().json().catch(() => null));
    if (!body.success) return deny(400);
  }
  const result = await auth.handler(request);
  if (!result.ok) return deny(result.status);
  if (!post) {
    result.headers.set("Cache-Control", "no-store");
    return result;
  }
  if (registering && actor) await recordSecurityEvent(actor.id, "Passkey added");
  // Forward session cookies but never serialize a session token or credential to browser JS.
  const headers = new Headers({ "Cache-Control": "no-store" });
  for (const cookie of result.headers.getSetCookie()) headers.append("Set-Cookie", cookie);
  return Response.json({ success: true }, { headers });
}
