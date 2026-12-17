# 21 — Neon PostgreSQL setup

The application uses Drizzle and the existing Node PostgreSQL driver. Mock development works without PostgreSQL. Database mode connects lazily and never falls back to demo data after a connection error.

## Choose a target

Use a separate, empty development database or Neon development branch for the first migration. The migration creates ten tables. If the database already contains FreeRank tables from another schema, compare them against the migration before applying it. Never drop an existing schema to resolve a migration conflict.

Use Node 22.24.0. Copy [.env.example](../.env.example) to the ignored file `.env.local`. Set the following variables locally or through the deployment environment. Keep credentials out of chat, logs and source control.

| Setting | Value |
|---|---|
| DATA_MODE | `db` for PostgreSQL or `mock` for local fixtures |
| DATABASE_URL | Pooled Neon connection string for the app, checks and seed |
| DATABASE_URL_UNPOOLED | Direct connection to the **same branch and database** for Drizzle Kit. If omitted the tools use DATABASE_URL |
| DB_FIXTURES | `true` only for a dedicated demonstration database. Leave false for reviewed data |
| NEXT_PUBLIC_SITE_URL | Local origin during development, https://freerank.dev for production |

Use the connection strings from Neon’s Connect dialog with TLS enabled. Server credentials must never use a NEXT_PUBLIC prefix. The app keeps a lazy pool of up to five connections per process. Node scripts read existing environment variables first, then .env.local and .env.

## First run

1. Verify the target branch and run `pnpm db:migrate` with the schema owner. The generated baseline is in [db/migrations](../db/migrations). There is no migration step during the application build.
2. Run `pnpm db:check` with the runtime URL. This checks the expected columns and reports the published count without writing. Zero entries is valid on a fresh database.
3. For demo data only, set DB_FIXTURES=true, run `pnpm db:seed`, then repeat `pnpm db:check`. The seed validates the fixtures before inserting in one transaction. Repeated seeds leave an already seeded database alone. Use a fresh branch to test changed fixtures.
4. On the dedicated seeded target, run `pnpm test:db`. The suite verifies repository reads, rollbacks and click persistence. It writes a test click. Never run it against production.
5. Run `pnpm dev` and open /categories, /leaderboard, /compare and /state. Restart the server after changing variables. `pnpm dev:mock` explicitly selects local JSON regardless of DATA_MODE.

## Deployment

Apply migrations to the intended branch and verify it before configuring Vercel. Use separate preview and production settings. The application reads the catalog during the build and at runtime. Supply DATA_MODE=db and DATABASE_URL at both stages. Keep the direct migration credential in the migration environment. Leave DB_FIXTURES=false and never seed a production database. Only switch to reviewed data after the release gates in [the roadmap](20-refactor-roadmap.md) pass.

For future changes, edit the Drizzle schema, run `pnpm db:generate`, review the SQL and test it on a disposable branch. Back up the target before any destructive operation. Keep stored metrics append-only. Live provider ingestion and scheduled snapshot publication remain separate work.
