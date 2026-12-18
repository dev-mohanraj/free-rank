import { and, desc, eq, gt, ne } from "drizzle-orm";
import { getDatabase } from "./client";
import { passkey, securityEvents, session, user } from "./admin-schema";

type Db = Pick<ReturnType<typeof getDatabase>, "select" | "insert" | "transaction">;
type Event = typeof securityEvents.$inferInsert["event"];

export async function recordSecurityEvent(userId: string, event: Event, db: Db = getDatabase()) {
  await db.insert(securityEvents).values({ userId, event });
}

export async function credentialOwner(credentialID: string, db: Db = getDatabase()) {
  const [owner] = await db.select({ email: user.email, verified: user.emailVerified, id: user.id })
    .from(passkey).innerJoin(user, eq(user.id, passkey.userId)).where(eq(passkey.credentialID, credentialID));
  return owner;
}

// Session and credential secrets never leave the server. Always read revocations directly.
export async function securityOverview(userId: string, db: Db = getDatabase()) {
  const [keys, sessions, events] = await Promise.all([
    db.select({ id: passkey.id, name: passkey.name, created: passkey.createdAt, synced: passkey.backedUp })
      .from(passkey).where(eq(passkey.userId, userId)).orderBy(desc(passkey.createdAt)),
    db.select({ id: session.id, created: session.createdAt, expires: session.expiresAt })
      .from(session).where(and(eq(session.userId, userId), gt(session.expiresAt, new Date())))
      .orderBy(desc(session.createdAt)),
    db.select({ id: securityEvents.id, event: securityEvents.event, created: securityEvents.createdAt })
      .from(securityEvents).where(eq(securityEvents.userId, userId)).orderBy(desc(securityEvents.id)).limit(20),
  ]);
  return { keys, sessions, events };
}

export function revokeAccess(userId: string, current: string, kind: "key" | "session", id: string, db: Db = getDatabase()) {
  return db.transaction(async tx => {
    if (kind === "key") {
      const deleted = await tx.delete(passkey).where(and(eq(passkey.userId, userId), eq(passkey.id, id)))
        .returning({ id: passkey.id });
      if (!deleted.length) return false;
      await tx.delete(session).where(and(eq(session.userId, userId), ne(session.id, current)));
      await recordSecurityEvent(userId, "Passkey removed", tx);
    } else {
      const deleted = await tx.delete(session).where(and(eq(session.userId, userId), eq(session.id, id), ne(session.id, current)))
        .returning({ id: session.id });
      if (!deleted.length) return false;
      await recordSecurityEvent(userId, "Session revoked", tx);
    }
    return true;
  });
}
