import { defineConfig } from "drizzle-kit";
import { migrationUrl } from "./db/cli-env";

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./db/migrations",
  ...(migrationUrl ? { dbCredentials: { url: migrationUrl } } : {}),
});
