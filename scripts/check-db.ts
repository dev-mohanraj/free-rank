import "../db/cli-env";
import { createDatabase } from "../db/client";
import { inspectDatabase } from "../db/check";

async function checkDatabase() {
  const db = createDatabase(process.env.DATABASE_URL);
  try {
    const result = await inspectDatabase(db);
    console.log(`PostgreSQL connected. ${result.tables} tables checked, ${result.published} published entries.`);
    if (result.hasFixtures && process.env.DB_FIXTURES !== "true") {
      console.error("Demo fixtures detected. Set DB_FIXTURES=true or choose a clean database before serving.");
      process.exitCode = 1;
    }
  } finally {
    await db.$client.end();
  }
}

checkDatabase().catch(() => {
  console.error("Database check failed. Check DATABASE_URL, connectivity, permissions and migrations.");
  process.exitCode = 1;
});
