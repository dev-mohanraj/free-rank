import { mkdir, rename, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { ZodError } from "zod";
import repos from "../data/repos.json";
import { previewIngestion } from "../src/features/ingestion/service";

async function main() {
  if (process.argv.slice(2).some(arg => arg !== "--dry-run")) {
    throw new Error("Only read-only previews are supported. Use pnpm ingest.");
  }
  const preview = await previewIngestion(repos);
  const directory = ".local/ingestion";
  const output = directory + "/preview.json";
  const temporary = directory + "/" + randomUUID() + ".tmp";
  await mkdir(directory, { recursive: true });
  try {
    await writeFile(temporary, JSON.stringify(preview, null, 2) + "\n", { flag: "wx", mode: 0o600 });
    await rename(temporary, output);
  } catch (error) {
    await unlink(temporary).catch(() => undefined);
    throw error;
  }
  console.log("Read-only preview saved to", output);
  console.table(preview.summary);
  for (const repo of preview.github) {
    if (repo.match === "review-redirect") console.warn("Review repository mapping", repo.requested, "→", repo.resolved);
  }
}

main().catch((error: unknown) => {
  if (error instanceof ZodError) {
    for (const issue of error.issues.slice(0, 10)) console.error(issue.path.join("."), issue.message);
  } else console.error(error instanceof Error ? error.message : "Ingestion failed");
  console.error("Batch rejected. No catalog rows or previous preview were changed.");
  process.exitCode = 1;
});
