import { readFile, mkdir, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { readListings } from "../src/features/ingestion/service";
import { approvedDrafts, reviewCatalog } from "../src/features/ingestion/review";

async function main() {
  const args = process.argv.slice(2);
  const stage = args.length === 2 && args[0] === "--stage";
  if (args.length && !stage) throw new Error("Expected pnpm catalog:review [--stage approved-models.json]");
  const url = process.env.CATALOG_STAGING_URL;
  if (stage && !url) throw new Error("Staging requires an explicit CATALOG_STAGING_URL");
  const batch = await reviewCatalog(await readListings());
  const directory = ".local/ingestion";
  await mkdir(directory, { recursive: true });
  const tmp = directory + "/" + randomUUID() + ".tmp";
  await writeFile(tmp, JSON.stringify(batch, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  await rename(tmp, directory + "/review.json");
  console.log(`${batch.drafts.length} draft candidates. ${batch.excluded.length} listings held for review.`);
  if (!stage) return;
  const approved = approvedDrafts(batch, JSON.parse(await readFile(args[1], "utf8")));
  const { createDatabase } = await import("../db/client");
  const { stageCatalog } = await import("../db/stage");
  const db = createDatabase(url);
  try {
    const inserted = await stageCatalog(db, approved);
    console.log(`Appended ${inserted} observations. No publication changes.`);
  } catch {
    throw new Error("Staging failed. Check the database, migrations and existing catalog identities.");
  } finally {
    await db.$client.end();
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "Review failed");
  process.exitCode = 1;
});
