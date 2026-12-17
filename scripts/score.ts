import { readFile } from "node:fs/promises";
import { ZodError } from "zod";
import { scoreCatalog } from "../lib/free-score";

async function preview() {
  const [, , file] = process.argv;
  const save = process.argv.length === 4 && process.argv[3] === "--snapshot";
  if (!file || (!save && process.argv.length !== 3)) throw new Error("Usage: pnpm score <observations.json> [--snapshot]");
  const target = process.env.CATALOG_STAGING_URL;
  if (save && !target) throw new Error("Snapshot requires an explicit CATALOG_STAGING_URL");
  const input: unknown = JSON.parse(await readFile(file, "utf8"));
  if (save) {
    const { createDatabase } = await import("../db/client");
    const { saveRankings } = await import("../db/history");
    const db = createDatabase(target);
    try {
      console.log(await saveRankings(db, input), "daily rankings recorded");
    } catch (error) {
      if (error instanceof ZodError) throw error;
      throw new Error("Snapshot failed. Check the target, published identities and prior snapshots.");
    } finally {
      await db.$client.end();
    }
    return;
  }
  const rows = scoreCatalog(input);
  process.stdout.write(JSON.stringify({ preview: true, rows }, null, 2) + "\n");
}

preview().catch((error: unknown) => {
  if (error instanceof ZodError) {
    for (const issue of error.issues) console.error(issue.path.join("."), issue.message);
  } else if (error instanceof SyntaxError) console.error("Invalid JSON input");
  else console.error(error instanceof Error ? error.message : "Failed to score batch");
  process.exitCode = 1;
});
