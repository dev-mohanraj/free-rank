import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { connectionUrl } from "./connection";

// Next loads these automatically. Standalone CLI tools need the same local settings.
for (const path of [".env.local", ".env"]) {
  if (existsSync(path)) loadEnvFile(path);
}

const direct = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
export const migrationUrl = direct ? connectionUrl(direct) : undefined;
