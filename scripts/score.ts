import { readFile } from "node:fs/promises";
import { ZodError } from "zod";
import { scoreCatalog } from "../lib/free-score";

async function preview() {
  const [, , file] = process.argv;
  if (!file || process.argv.length !== 3) throw new Error("Usage: pnpm score <observations.json>");
  const rows = scoreCatalog(JSON.parse(await readFile(file, "utf8")));
  process.stdout.write(JSON.stringify({ preview: true, rows }, null, 2) + "\n");
}

preview().catch((error: unknown) => {
  if (error instanceof ZodError) {
    for (const issue of error.issues) console.error(issue.path.join("."), issue.message);
  } else if (error instanceof SyntaxError) console.error("Invalid JSON input");
  else console.error(error instanceof Error ? error.message : "Failed to score batch");
  process.exitCode = 1;
});
