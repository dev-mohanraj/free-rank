# Phase 2A · Private editorial desk

[Open the local desk](http://localhost:3000/admin). Missing credentials leave the desk locked. Public browsing and the development-only [local preview](http://localhost:3000/preview) still work. Preview decisions stay in the browser. They cannot change shared decisions.

## Configuration

1. Choose a dedicated local PostgreSQL database for testing. Keep the empty Neon branch unchanged until authorized. Set DATABASE_URL and DATABASE_URL_UNPOOLED to the same target. Confirm the target before running `pnpm db:migrate`, which applies every pending migration. The [admin migration](../db/migrations/0002_lucky_absorbing_man.sql) creates five new tables. It inserts no catalog records.
2. Register a Google OAuth web client following the [Better Auth Google guide](https://better-auth.com/docs/authentication/google). For localhost, use the exact redirect URI `http://localhost:3000/api/auth/callback/google`. For the planned domain, use `https://freerank.dev/api/auth/callback/google`. Keep development and production credentials separate.
3. Configure the server variables in [.env.example](../.env.example) through the local ignored environment file or the deployment secret store. BETTER_AUTH_URL is the exact site origin without a trailing slash. BETTER_AUTH_SECRET should be independently generated from at least 32 random bytes. Supply GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Keep credentials out of client bundles, logs and chat.
4. Set ADMIN_EMAILS to comma-separated verified Google addresses of editors. ADMIN_VIEWER_EMAILS grants optional read-only access. Addresses match exactly after trimming and lowercasing. An address on both lists gets administrator access. Restart the server after changing configuration. Removing an address from both lists blocks future requests after reload. Revoke active sessions before reassigning accounts.
5. Open /admin and sign in. Test a viewer separately. Check the recent decisions and sign out. The server validates the session and role on each protected request and write. Sessions have an eight-hour lifetime. The only public OAuth handler is the Google callback. Sign-in and sign-out use Next.js server actions.

## Review behavior

Administrators can mark curated candidates Pending, Held or Approved. Tool approvals require a matching saved pricing check and a reviewed plan. Run `pnpm ingest --pricing` locally to generate the ignored pricing snapshot. The scheduled artifact is separate from deployed application storage. Environments without the snapshot keep tool approvals disabled. Model approvals refer to reviewed identities. A changed model record or plan excerpt starts a new review.

Each change appends the decision, candidate fingerprint, name, prior revision, actor ID and UTC timestamp to PostgreSQL. The desk shows the latest 30 events and joins the actor’s current email. A unique predecessor prevents concurrent edits from overwriting a decision. Refresh to see other editors’ changes. No decision publishes, stages, or scores a candidate. The Phase 2B ingestion pipeline still needs to consume these shared decisions. The existing local selection export is separate.

## Verification

The isolated fixture database supports `pnpm test:db` after the fixture setup in the README. The editorial contract rolls back its test rows. The anonymous admin smoke test runs with `pnpm test:e2e e2e/admin.spec.ts`. Live Google consent requires real credentials. Keep test session helpers outside the application.
