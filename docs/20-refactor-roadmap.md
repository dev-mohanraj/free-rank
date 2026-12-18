# 20 — FreeRank at freerank.dev

**Phase 3A · Admin and monetization infrastructure in development.** This roadmap controls sequencing and product decisions. Keep the page contracts in [19](19-category-first-redesign.md), tokens in [15](15-design-system.md) and mock contract in [10](10-msw-mock-first.md). Treat [18](18-phase-0-2-completion-plan.md) as a historical audit.

## What visitors can do

Lead with **The State of Free AI**. Let people browse by task, search for a subscription and check trade-offs before switching. A visitor who opens Video should be able to find a tool, check access and compare a second choice without signing in. A visitor searching for Cursor should find candidate replacements and a calculator that accounts for retained costs.

Use the editorial structure of [State of Devs](https://stateofdevs.com/en-US) and [State of CSS](https://stateofcss.com/en-US) alongside the replacement journey of [SaaS Is Dead](https://saasisdead.si/). Draw original artwork. Keep pricing, rights and verification language precise.

## Delivery order

| Phase | Work in order | Evidence required to advance |
|---|---|---|
| 0 · M1–M4 | Shared illustrated shell → search and populated category index → comparisons, details, rankings, calculator and changes → accessibility, architecture and CI checks | Complete the [release checklist](19-category-first-redesign.md#delivery-and-exit-checks), including Lighthouse ≥95 and bundle budgets. Verify the no-JS journey. |
| 1 · M5 | 30 reviewed entries, subscription mappings, methodology, initial /state report, Resend confirmation, Umami, Sentry, policies, metadata and public deployment | Verified production facts, 500 calculator uses and 100 confirmed signups |
| 2 · M6–M7 | Neon and Drizzle, ingestion, scoring, protected editorial review, daily history, alternatives and automated report | 100 entities, four hubs, 20 replacement guides, 50 indexed pages, seven successful daily refreshes and tested backup restore |
| 3A | Scout private batch review, direct placements, AdSense setup and revenue estimates | Isolated approval, replay rejection, inactive ad checks and no public changes |
| 3B · M8 | Optional affiliate upgrades, 50 reviewed comparisons, /changes newsletter, aggregate attribution and /partners media kit | First verified affiliate click, 100 confirmed subscribers, independent rankings and verified disclosures |

Keep the active phase in AGENTS.md until evidence is recorded. Separate implementation from observed adoption. Never simulate visits, subscribers, earnings or successful cron runs.

## Navigation and report

- Keep /categories/developer and /models/[slug] stable. Use /leaderboard?q= for search, /compare/result?a=…&b=… for ad hoc comparisons and /compare/[slug] for reviewed pairs.
- Order homepage sections by task, paid replacements, rankings, report highlights, dated changes and planner. Omit unavailable chapters and links. Label mock examples and prevent indexing.
- Launch /state with distinct published totals, category coverage, hosting, commercial rights, allowances and methodology. Include denominators and unknowns. Use accessible tables with optional charts. Publish trends only with comparable dated observations.
- After Phase 3, add annual opt-in survey editions when a returning audience exists. Separate reported usage and sentiment from measured catalog facts and scoring.

## Production handoff

1. Keep mock builds independent of credentials. Before public launch, remove forced mock mode and catch-all rewrites from Vercel. Serve only reviewed data. Configure NEXT_PUBLIC_SITE_URL=https://freerank.dev, HTTPS, www redirect, sitemap and canonical checks. Keep previews out of search.
2. Follow [09 §5](09-build-spec.md) for versioned scoring. Quality 35%, popularity 25%, savings 20%, reliability 10%, community 10%. The older test-local calculation is superseded. Exclude affiliate and sponsor signals. Publish source dates and input coverage.
3. Run GitHub Actions at 12:00 UTC. Validate OpenRouter, Hugging Face and GitHub batches and reviewed allowance facts. Reject invalid batches in full. Commit immutable snapshots, scores and changes together. Retry idempotently, alert on failure and keep the last good snapshot live.
4. Keep free recommendations independent of paid offers. Use allowlisted 302 redirects and disclose commissions above the fold and inline. Store only permitted click fields. Prepare sponsor materials in Phase 3 and defer sponsor sales until later.

## Phase 0 checkpoint

- Implemented the shared shell, category artwork, directory, GET search, filtered lists, profile pages, paired comparisons, calculator sharing and labeled mock changes. Demo rankings stay alphabetical until scores have evidence.
- Verified on Node 22.24.0 with 44 passing unit and contract tests, 40 passing desktop and mobile Chrome cases, typecheck and mock production build. Lint reported 39 warnings and zero errors. The browser suite covers discovery and comparisons with JavaScript disabled and missing-page HTTP status.
- Keep Phase 0 open for CI, bundle measurements, Lighthouse, accessibility and dependency audits, architecture boundary checks and remaining evidence-aware filters. The current app uses root-level route and component folders. Move to the target src layout separately to avoid multiple active App Router roots.

## Phase 1 and 2 development checkpoint

Development started in parallel. The release gate remains at Phase 0. The scoring preview does not write snapshots. Production activation and scheduled refreshes remain pending.

- **M5** — Open /state for distinct published counts, category overlap, hosting and evidence gaps. /methodology reads the same weights as the preview engine. Next milestones include 30 reviewed entries, per-fact rights and allowance evidence, signup confirmation and measurement.
- **M6** — Run `pnpm score <observations.json>` on a local JSON array. Each entry requires UUID fields `id`, `providerId`, `categoryId`, a `name` and a nonempty `signals` object. Each signal requires a numeric `value`, `source`, HTTPS `sourceUrl`, UTC `asOf` and UTC `ingestedAt`. See [the scoring contract tests](../lib/free-score.test.ts) for synthetic examples.
- Supported inputs are elo, analysis, tokens, downloads, stars, savingsRatio, reliability, views, saves and organicClicks. Use comparable monthly prices and free values for the ratio. Use seven-day totals for activity. All inputs are nonnegative. Counts must be integers and reliability must be between zero and one.
- Invalid batches exit with status 1 before output. Valid batches print a preview with inputs, weights, components, version and ranks. Only rows marked isFeatured qualify for the provider-limited top list. Fewer than ten may qualify. All rows remain in the full ordering.
- Follow §5.2 of the build spec for missing inputs. The neutral value is 0.5. A valid URL and timestamp establish structure only. Human source review is required before publishing. Fixture scores must never be submitted as observations.
- The [Neon integration](21-neon.md) adds decimal scores, provenance, input and breakdown columns, migrations, transactional demo seeding and the PostgreSQL repository. Local PostgreSQL checks cover the schema and runtime reads. The Neon development branch has been migrated and verified with an empty catalog. Live publication and scheduled snapshots remain open.

## Read-only ingestion

Run `pnpm ingest` with Node 22 to produce `.local/ingestion/preview.json`. No database connection or API key is used. This file is ignored by Git. Inspect its generatedAt timestamp before review. The CLI replaces it atomically after the complete batch passes validation. If any source fails, the command exits with an error and keeps the previous preview.

| Source | What to review |
|---|---|
| [OpenRouter models](https://openrouter.ai/api/v1/models) | Inspect the review list first. Every listed price must be zero. Conditional rates, negative sentinels and per-request charges are excluded. Separate routing aliases from individual models. |
| [Hugging Face Hub](https://huggingface.co/api/models?sort=downloads&direction=-1&limit=100) | The sample covers the top 100 by downloads. Match exact Hub IDs only. Outside-sample means no evidence in this sample. Keep license tags separate from commercial permissions. |
| [GitHub repositories](../data/repos.json) | Fetch each mapped repository once. A changed owner or name requires review. Withhold its stars, license and activity until the mapping is corrected. |

Each source row stores its URL, observation time and ingestion time. The observation time records when FreeRank fetched the response. Provider modification dates remain separate. Review pricing, allowance, commercial terms and canonical identity before assigning catalog IDs. The preview is deliberately separate from the scoring input and the public catalog.

## Daily preview checkpoint

The [first review](22-catalog-review.md) identified nine draft candidates and five exclusions. The local preview passed. The GitHub Actions schedule is prepared. Count successful daily runs only after the workflow is active. Neon was empty at that checkpoint.

## Phase 2A development checkpoint

The [private editorial desk](23-admin.md) adds Google sign-in, administrator and viewer access, shared decisions and audit history. Activation requires OAuth credentials and an authorized database migration. The public catalog stays unchanged.

## Phase 2B development checkpoint

[Catalog management and publication](24-publication.md) now use the shared editorial desk. Manual submissions, bulk approval, explicit single-entry publication and withdrawal were exercised on isolated PostgreSQL. Live publication remains an administrator decision.

## Phase 2C development checkpoint

On 18 December 2026 the [development refresh](25-refresh.md) recorded nine ranked models and four unranked tools. The existing 13 published listings remained unchanged. The first snapshot establishes a baseline. Scheduled writes and launch gates remain open.

## Phase 2D · Shared design and Changes

The first increment introduces charcoal and violet dark mode, a matching light palette, mint highlights, active navigation and an original satellite illustration on /changes.

- Select a snapshot in the last 90 days. Filters are shareable through the day and filter query parameters. The first snapshot establishes the baseline even when the stored additions count equals the catalog size.
- Ranked membership comes from sourced daily metrics. Successful refresh summaries supply unranked membership. Only currently published listings receive public links. Historical totals can include withdrawn listings. Removed listings appear as counts.
- Added requires complete membership for the previous snapshot. Rank changes require consecutive UTC days and matching score versions. An unranked listing has no score for that observation. Missing historical evidence stays unknown.
- The free-tier feed is curated separately in `data/verified-plan-changes.json`. An editor records slug, UTC date (YYYY-MM-DD), before, after, source and HTTPS sourceUrl after checking the provider. The public feed shows the source name and links to the public listing. Raw monitoring warnings remain private.

The remaining design work covers the homepage, category discovery, rankings, listing details, comparison flows and editorial dashboard. Production scheduling and launch criteria remain on the Phase 2C checklist.

### Phase 2D · Brand and control consistency

The violet F and rank bars now identify the header, browser icon, Apple icon and social preview. The header groups the stack builder with the theme switch. The switch keeps the accessible name “Dark theme” and persists the selected theme.

Use the shared `.button` and `.form-field` classes for forms. Control height is 38px on desktop and 44px on coarse pointers. The compact header uses separate 34px and 40px targets. Standard HTML selects keep native keyboard and touch behavior. Browsers with customizable select support use themed desktop menus.

The regression checks in `e2e/controls.spec.ts` cover theme persistence, field and button alignment, and calculator fit at 320px. Check signed-in editorial forms separately with an authorized account.

### Phase 2D.2–2D.4 · Discovery, comparison and administration

The directory now includes an illustrated search header and category cards with links to up to three published entries. The listing examples are alphabetical. Rankings, comparisons and model pages display sourced Free Scores with observation dates. Unranked entries stay visible. The editorial desk groups catalog, research and operational views, with a separate refresh summary for manual and scheduled activity. The summary includes manual runs in its successful-day count. Google OAuth and the verified-address allowlist remain in effect.

### Phase 2E · Development verification on 18 December 2026

- Added five private candidates for audio, research, development, video and writing. Verify the shared pricing observation, access conditions and commercial rights before individual publication.
- The [development refresh](25-refresh.md) is configured. A first scheduled result, seven consecutive successful daily runs, production deployment, additional published coverage and real user adoption remain unverified.
- Local mock production build checks returned one H1 and canonical metadata on 13 routes. All 53 internal links checked returned successful responses. Mobile Lighthouse performance was 99 on the homepage and 100 on rankings and compare. Accessibility was 100 on those three routes. These are local measurements.
- The modern browser shared script payload measured 147,075 bytes gzip, excluding the legacy noModule polyfill. The 100 KB shared target remains open. The highest route total measured was 150,400 bytes on the calculator. Measure again before release.
- An isolated PostgreSQL dump and restore preserved fixture counts for entities, metrics, snapshots and migrations. A restore exercise with the actual production backup remains outstanding.

### Admin authentication

Google OAuth is the only admin sign-in method. Migration 0004 was applied to Neon development before the rollback. Keep its history and schema definitions in sync. The application no longer reads or writes either table added by that migration.

### Phase 3A · Advertising readiness

The [monetization dashboard](23-admin.md#phase-3a-monetization) supports private previews, manual revenue estimates, direct sponsorships and consent-gated AdSense, Carbon Cover and EthicalAds placements. Public ads default to off. AdSense requires a publisher account, site review, ad unit IDs, commercial hosting and an external consent manager. Browser checks used a simulated script. Live earnings and real impressions remain unverified.
