import { mkdir, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { createDatabase } from "../db/client";
import { startRun, finishRun, publishedRows, latestFeed } from "../db/refresh";
import { collect, dailyInputs } from "../src/features/ingestion/daily";
import { pricingSchema, pricingSnapshot } from "../src/features/ingestion/pricing";
import { runSummary, type Summary } from "../lib/refresh";

async function save(name: string, value: unknown) {
  if (!value) return;
  const directory = ".local/ingestion/";
  await mkdir(directory, { recursive: true });
  const tmp = directory + randomUUID() + ".tmp";
  await writeFile(tmp, JSON.stringify(value, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  await rename(tmp, directory + name + ".json");
}

async function refresh() {
  const write = process.argv.length === 3 && process.argv[2] === "--write";
  if (process.argv.length !== 2 && !write) throw new Error("Invalid arguments");
  const db = write ? createDatabase(process.env.REFRESH_DATABASE_URL) : null;
  const startedAt = new Date();
  let id: string | undefined;
  let summary: Summary = { sources: {}, alerts: [], missing: [], unranked: [], ranked: 0 };
  try {
    if (db) id = await startRun(db, startedAt);
    const previous = db ? pricingSchema.safeParse(await latestFeed("pricing", db)).data : await pricingSnapshot();
    const feeds = await collect(previous);
    summary = feeds.summary;
    const { discovery, pricing, review, github } = feeds;
    const entries = db ? await publishedRows(db) : [];
    const { inputs, missing, unranked } = dailyInputs(entries, review, github);
    summary.missing = missing;
    summary.unranked = unranked;
    const failed = Object.values(summary.sources).includes("failed") || missing.length > 0;
    const status = failed ? "failed" : inputs.length ? "success" : "empty";
    summary.ranked = status === "success" ? inputs.length : 0;
    const finishedAt = new Date();
    if (startedAt.toISOString().slice(0, 10) !== finishedAt.toISOString().slice(0, 10)) throw new Error("UTC day changed");
    const result = db && id ? await finishRun(db, id, { status, summary: runSummary.parse(summary), pricing, discovery }, inputs, finishedAt)
      : failed ? "failed" : "preview";
    id = undefined;
    if (result === "skipped") summary.ranked = 0;
    console.table(summary.sources);
    for (const alert of summary.alerts) console.warn("Pricing or source alert:", alert);
    console.log(result, summary.ranked, "ranked,", missing.length, "missing signals");
    await Promise.all([save("pricing", pricing), save("review", review), save("discovery", discovery),
      save("refresh", { startedAt, finishedAt, status: result, summary })]);
    if (failed) process.exitCode = 1;
  } catch {
    if (db && id) {
      summary.sources["Ranking transaction"] = "failed";
      await finishRun(db, id, { status: "failed", summary }, []);
    }
    throw new Error("Refresh failed");
  } finally {
    await db?.$client.end();
  }
}
refresh().catch(() => {
  console.error("Refresh failed. Check source health, the dedicated connection and the refresh migration.");
  process.exitCode = 1;
});
