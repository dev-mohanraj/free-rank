import { z } from "zod";

const emails = z.string().transform(value => value.split(",").map(s => s.trim().toLowerCase()).filter(Boolean))
  .pipe(z.array(z.string().email()));
const config = z.object({
  ADMIN_EMAILS: emails.refine(list => list.length > 0),
  ADMIN_VIEWER_EMAILS: emails.default([]),
  GOOGLE_CLIENT_ID: z.string().trim().min(1),
  GOOGLE_CLIENT_SECRET: z.string().trim().min(1),
  BETTER_AUTH_SECRET: z.string().trim().min(32),
  BETTER_AUTH_URL: z.string().url().refine(value => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return url.origin === value && (url.protocol === "https:" ||
      (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)));
  }),
  DATABASE_URL: z.string().url().regex(/^postgres(ql)?:\/\//),
});

export function adminConfig(env: Record<string, string | undefined> = process.env) {
  const result = config.safeParse(env);
  return result.success ? result.data : null;
}

export function roleFor(settings: Pick<z.infer<typeof config>, "ADMIN_EMAILS" | "ADMIN_VIEWER_EMAILS">,
  email: string, verified: boolean) {
  if (verified !== true) return null;
  const key = email.trim().toLowerCase();
  if (settings.ADMIN_EMAILS.includes(key)) return "admin";
  if (settings.ADMIN_VIEWER_EMAILS.includes(key)) return "viewer";
  return null;
}

export const decisionSchema = z.object({
  identity: z.string().regex(/^[a-f0-9]{64}$/),
  previousId: z.coerce.number().int().nonnegative().max(2147483647),
  decision: z.enum(["Approved", "Held", "Pending"]),
});

export const freshSeconds = 300;

export function recentSignIn(created: Date, now = Date.now()) {
  const age = now - created.getTime();
  return age >= 0 && age < freshSeconds * 1000;
}

export function requiresRecentSignIn(action: string) {
  return ["Published", "Unpublished", "Archived", "Restored"].includes(action);
}

export const revokeSchema = z.object({
  kind: z.enum(["key", "session"]), id: z.string().min(1).max(256), confirm: z.literal("yes"),
});
