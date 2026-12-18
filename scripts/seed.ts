import "../db/cli-env";
import { createDatabase } from "../db/client";
import { seedFixtures } from "../db/seed";

async function seed() {
  if (process.env.DB_FIXTURES !== "true" || process.env.NODE_ENV === "production" || process.env.VERCEL) {
    throw new Error("Use DB_FIXTURES=true only on a dedicated development database");
  }
  const db = createDatabase(process.env.DATABASE_URL);
  try {
    console.log(await seedFixtures(db));
  } finally {
    await db.$client.end();
  }
}

seed().catch(error => {
  const message = error instanceof Error ? error.message : "";
  console.error(/^(Use DB_FIXTURES|Fixture seed requires|Invalid fixture|A PostgreSQL|Expected a PostgreSQL)/.test(message)
    ? message : "Database seed failed. Check connectivity, migrations and fixture constraints.");
  process.exitCode = 1;
});
