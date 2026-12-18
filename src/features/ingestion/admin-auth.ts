import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { getDatabase } from "@/db/client";
import { user, session, account, verification } from "@/db/admin-schema";
import { adminConfig, roleFor } from "@/lib/admin";

export function adminOptions(settings: NonNullable<ReturnType<typeof adminConfig>>) {
  return {
    appName: "FreeRank",
    baseURL: settings.BETTER_AUTH_URL,
    secret: settings.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDatabase(), { provider: "pg" as const, schema: { user, session, account, verification } }),
    session: { expiresIn: 8 * 60 * 60, disableSessionRefresh: true },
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
      user: { create: { before: async (candidate: { email: string; emailVerified: boolean }) =>
        roleFor(settings, candidate.email, candidate.emailVerified) ? undefined : false as const } },
    },
    onAPIError: { errorURL: settings.BETTER_AUTH_URL + "/admin?error=signin" },
  };
}

export function adminAuth() {
  const settings = adminConfig();
  if (!settings) return null;
  return betterAuth({ ...adminOptions(settings), plugins: [nextCookies()] });
}

export async function currentAdmin() {
  const settings = adminConfig();
  const auth = adminAuth();
  if (!auth || !settings) return null;
  const result = await auth.api.getSession({ headers: await headers() });
  if (!result) return null;
  const role = roleFor(settings, result.user.email, result.user.emailVerified);
  return role ? { id: result.user.id, email: result.user.email, role } : null;
}
