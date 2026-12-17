import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { connectionUrl } from "./connection";

export function createDatabase(url: string | undefined) {
  const connectionString = connectionUrl(url);
  const pool = new Pool({
    connectionString,
    enableChannelBinding: new URL(connectionString).searchParams.get("channel_binding") === "require",
    max: 5,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
    allowExitOnIdle: true,
  });
  pool.on("error", () => console.error("Idle PostgreSQL connection closed unexpectedly"));
  return drizzle(pool);
}

const runtime = globalThis as typeof globalThis & { freeRankDatabase?: ReturnType<typeof createDatabase> };

export function getDatabase() {
  return runtime.freeRankDatabase ??= createDatabase(process.env.DATABASE_URL);
}
