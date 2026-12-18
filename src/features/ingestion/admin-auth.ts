import { passkey as passkeyPlugin } from "@better-auth/passkey";
import { APIError } from "better-auth/api";
import type { BetterAuthOptions } from "better-auth";
import { credentialOwner, recordSecurityEvent } from "@/db/admin-security";
import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { getDatabase } from "@/db/client";
import { user, session, account, verification, passkey } from "@/db/admin-schema";
import { adminConfig, roleFor, freshSeconds, recentSignIn } from "@/lib/admin";

export const securityEnabled = process.env.ADMIN_PASSKEYS === "true";

export function adminOptions(settings: NonNullable<ReturnType<typeof adminConfig>>) {
  return {
    appName: "FreeRank",
    baseURL: settings.BETTER_AUTH_URL,
    secret: settings.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDatabase(), { provider: "pg" as const, schema: { user, session, account, verification, passkey } }),
    session: { freshAge: freshSeconds, expiresIn: 8 * 60 * 60, disableSessionRefresh: true },
    account: { encryptOAuthTokens: true, accountLinking: { enabled: false } },
    socialProviders: {
      google: {
        overrideUserInfoOnSignIn: true,
        clientId: settings.GOOGLE_CLIENT_ID,
        clientSecret: settings.GOOGLE_CLIENT_SECRET,
        mapProfileToUser(profile: { email: string; email_verified: boolean }) {
          if (!roleFor(settings, profile.email, profile.email_verified)) throw new Error("Access denied");
          return { email: profile.email.toLowerCase() };
        },
      },
    },
    databaseHooks: {
      session: { create: { after: async (created, ctx) => {
        if (securityEnabled) await recordSecurityEvent(created.userId,
          ctx?.path === "/passkey/verify-authentication" ? "Passkey sign-in" : "Google sign-in");
      } } },
      user: { create: { before: async (candidate: { email: string; emailVerified: boolean }) =>
        roleFor(settings, candidate.email, candidate.emailVerified) ? undefined : false as const } },
    },
    onAPIError: { errorURL: settings.BETTER_AUTH_URL + "/admin?error=signin" },
  } satisfies BetterAuthOptions;
}

export function adminAuth() {
  const settings = adminConfig();
  if (!settings) return null;
  const webAuthn = passkeyPlugin({
    rpID: new URL(settings.BETTER_AUTH_URL).hostname,
    rpName: "FreeRank",
    origin: settings.BETTER_AUTH_URL,
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
    registration: { requireSession: true },
    authentication: {
      afterVerification: async ({ clientData }) => {
        const owner = await credentialOwner(clientData.id);
        if (!owner || roleFor(settings, owner.email, owner.verified) !== "admin") {
          throw new APIError("FORBIDDEN");
        }
      },
    },
  });
  return betterAuth({ ...adminOptions(settings), plugins: [webAuthn, nextCookies()] });
}

export async function currentAdmin() {
  const settings = adminConfig();
  const auth = adminAuth();
  if (!auth || !settings) return null;
  const result = await auth.api.getSession({ headers: await headers() });
  if (!result) return null;
  const role = roleFor(settings, result.user.email, result.user.emailVerified);
  return role ? { id: result.user.id, email: result.user.email, role, sessionId: result.session.id, fresh: recentSignIn(result.session.createdAt) } : null;
}
