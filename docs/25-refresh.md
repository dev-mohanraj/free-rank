# Daily rankings and source monitoring

## Development checkpoint, 18 December 2026

Migration 0003 added refresh_runs on the Neon development branch. One manual run completed at 05:20:50 UTC. The same 13 listings remained published across three categories. Nine models had verified Hugging Face downloads. Claude, Grok, GitHub Copilot and Gemini API lacked a mapped signal and remain unranked. Review the Cursor redirect, unreadable ChatGPT pricing and GitHub repository redirect before changing any source mapping.

This is one manual snapshot. Launch still requires 100 verified listings, 10 populated categories, 20 subscription replacement guides and seven consecutive successful daily refreshes. Track scheduled execution separately from the dashboard’s count of successful UTC days, which includes manual runs.

## Operating the refresh

- Run `pnpm refresh` for a local source preview. It writes evidence under `.local/ingestion/` and does not query the catalog.
- For an authorized database refresh, apply migrations on the intended branch with `pnpm db:migrate` using its direct connection. Supply that branch’s pooled connection as `REFRESH_DATABASE_URL` to `pnpm refresh --write`. The command never publishes a listing.
- The GitHub Actions workflow targets 12:00 UTC (5:30 PM IST). To enable scheduled writes, merge the workflow to the default branch main and configure the Actions secret `REFRESH_DATABASE_URL` for the approved target. Without that secret or on another branch it runs a preview. No production activation was performed.
- Inspect [Refresh status](/admin?view=monitor) for the last 100 attempts, source checks, alerts, unmapped listings and successful days. A running job older than ten minutes may have been interrupted. Check Actions logs before retrying. Jobs that fail before connecting cannot log a database attempt.
- Pricing and Discovery read their latest available shared evidence in database mode. Local files serve as a fallback when shared evidence is absent. Inspect changes manually. A redirect or missing text alone cannot establish that a plan ended.

## Data integrity

OpenRouter and Hugging Face supply model evidence. GitHub supplies repository observations. Models.dev and Ollama feed discovery. Only verified mappings enter versioned scoring. Missing required observations or failed sources block the ranking batch. Saved evidence and warnings remain available for review. The transaction verifies membership including explicitly unranked listings. A second successful attempt on the same UTC day skips the snapshot.

Movement compares consecutive UTC dates with the same score version. Charts appear after two observations and break at gaps or version changes. The first snapshot establishes a baseline.

## Phase 2E development automation · 18 December 2026

The repository workflow is active on main. The Actions secret REFRESH_DATABASE_URL targets the Neon development branch through the dedicated freerank_refresh login. The application owner connection stays outside Actions. The restricted role can read the four catalog and refresh tables, insert metrics, snapshots and runs, finish runs, and update only the score and update time on entities. MAINTAIN on entities and catalog_daily permits the required transaction locks. The role cannot publish, delete or read admin sessions. A rollback test confirmed the branch identity, permissions and locks.

The configured schedule is 12:00 UTC. Check the first scheduled result in Actions and /admin?view=monitor. The manual baseline is already stored, so a second successful attempt on the same UTC date should skip the ranking write. A skip cannot count as a second successful day. Production is a separate target.

The pricing registry grew from six to eleven providers. Historical reads accept the original ordered six-provider batch. New observations must validate all eleven. Newly monitored sources stay pending until the shared job supplies evidence and an editor verifies it. A local preview is never a shared editorial decision.
