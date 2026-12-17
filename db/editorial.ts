import { desc, eq } from "drizzle-orm";
import { editorialEvents, user } from "./admin-schema";
import { getDatabase } from "./client";

type ReviewDatabase = Pick<ReturnType<typeof getDatabase>, "select" | "selectDistinctOn" | "insert">;

export async function reviewHistory(identities: string[], db: ReviewDatabase = getDatabase()) {
  const current = await db.selectDistinctOn([editorialEvents.identity], {
    identity: editorialEvents.identity, decision: editorialEvents.decision, id: editorialEvents.id,
  }).from(editorialEvents).orderBy(editorialEvents.identity, desc(editorialEvents.id));
  const recent = await db.select({ event: editorialEvents, email: user.email }).from(editorialEvents)
    .innerJoin(user, eq(editorialEvents.actorId, user.id)).orderBy(desc(editorialEvents.id)).limit(30);
  return { latest: new Map(current.filter(row => identities.includes(row.identity)).map(row => [row.identity, row])), recent };
}

export async function appendDecision(entry: typeof editorialEvents.$inferInsert, db: ReviewDatabase = getDatabase()) {
  const [latest] = await db.select().from(editorialEvents).where(eq(editorialEvents.identity, entry.identity))
    .orderBy(desc(editorialEvents.id)).limit(1);
  if ((latest?.id ?? 0) !== entry.previousId) return false;
  if ((latest?.decision ?? "Pending") === entry.decision) return true;
  // The unique predecessor index rejects competing edits from the same revision.
  const saved = await db.insert(editorialEvents).values(entry).onConflictDoNothing().returning({ id: editorialEvents.id });
  return saved.length === 1;
}
