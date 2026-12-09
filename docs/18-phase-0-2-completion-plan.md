# 18 — Phase 0–2 Completion Plan

**Status:** Active · **Author:** Mohanraj Venkatachalam · **Updated:** 2026-12-10
**Scope:** Phase 0, 1, 2 · **Supersedes:** the external audit checklist
**Source of truth:** `dev-mohanraj/free-rank` · working tree `/Users/Mohan/free-rank`

**Status vocabulary:** **Done** · **Partial** · **Missing** · **Unverified (dashboard)**. No item is marked Done from assumption.

---

## 1. Repository and deploy source

| Fact | Value |
|---|---|
| Canonical repo | `dev-mohanraj/free-rank` (private) |
| Default branch | `main` |
| Working tree | `/Users/Mohan/free-rank` — clean, `0/0` vs `origin/main`, at `a870d1c` |
| Remote branches | `origin/main` only |
| Stale local branches | `production`, `testing` at `274a45d`, deleted — never pushed |
| Abandoned clone | `/Users/Mohan/freerank` — remote 404, **do not use** |

**Why the live site still shows FreeModelIndex:** the rename was committed as `3d88a46` in the abandoned clone. The tracked repo had no such commit. This was not a GitHub permission problem.

**Sprint 0 actions**

1. Stop editing `/Users/Mohan/freerank`; it is abandoned.
2. Confirm in Vercel that the project Git source is `dev-mohanraj/free-rank` and the production branch is `main`. *(Unverified — dashboard.)*
3. Re-apply the `FreeRank` rename in the canonical tree, commit, push to `main`.

**Sprint 0 exit gate:** one working tree, one remote, `git push origin main` succeeds, Vercel production deploy originates from `main`, live site renders `FreeRank`.

---

## 2. Verified status

### Phase 0 — Foundation

| Item | Status | Evidence |
|---|---|---|
| App Router, TypeScript, Tailwind, shadcn/ui | Done | `package.json`, `app/`, `components/ui/`, `components/layout/` |
| Repository pattern + mock repo + DB stub | Done | `lib/repo/{index,mock,db,factory}.ts` |
| Fixtures | Done | `data/seed/*.json` — 11 entities, 8 providers, 6 offers, 3 comparisons |
| MSW browser + node + handlers | Done | `src/mocks/` |
| Env validation, cache tags, Zod schemas | Done | `lib/env.ts`, `lib/cache-tags.ts`, `lib/schemas.ts` |
| Drizzle schema | Done | `db/schema.ts` — 12 tables incl. `metrics_daily`, `offers`, `clicks` |
| UI refactor (Editorial + Data Dashboard + Card Discovery) | **Done** | `SiteHeader`, `SiteFooter`, `Breadcrumbs`, `Providers`; `Table`, `ScoreChip`, `RankMovement`, `FreeTierMatrix`, `EntityCard`; all 6 pages use shared shell |
| Migrations | **Missing** | no `db/migrations/` |
| Seed script | **Missing** | `db:seed` → `scripts/seed.ts`; `scripts/` is empty |
| CI | **Missing** | no `.github/workflows/` |
| Brand | **Done** | FreeRank applied across `app/`, `components/`, `docs/`, `README.md`, `AGENTS.md`, templates; brand assets wired (icon, favicon, OG image, tokens) |
| Sentry / Umami / Resend / uptime / backups | **Unverified** | no configuration in repo |
| Security headers | Partial | declared in `vercel.json`; not enforced at runtime locally |

### Phase 1 — First experience

| Item | Status | Evidence |
|---|---|---|
| Home, calculator, 4 categories, leaderboard, changes, compare, model pages | Done | `app/**` |
| 30-model catalogue | **Missing** | 11 entities |
| Per-page canonical | **Missing** | `app/layout.tsx:34` — `canonical: "/"` inherited by every route |
| Sitemap / robots / `llms.txt` | **Missing** | none present |
| JSON-LD | **Missing** | no `application/ld+json` |
| OG image | **Missing** | `/og-default.png` referenced, not in `public/` |
| Waitlist | Partial | `app/api/waitlist/route.ts` exists; persistence unverified |

### Phase 2 — Data engine

| Item | Status | Evidence |
|---|---|---|
| Free Score implementation | **Missing** | no `lib/free-score.ts`; weights exist only inside `lib/free-score.test.ts`. Published scores are fixture values |
| Ingestion (OpenRouter / HF / GitHub) | **Missing** | `scripts/` empty |
| Daily snapshots + 12:00 UTC cron | **Missing** | no workflow |
| 100 entity pages | **Missing** | 11 |
| Alternatives pages | **Missing** | no route |
| Search + filters | **Missing** | absent |
| History + rank attribution | **Missing** | absent |
| Admin | **Missing** | no route |
| `/go/[offerId]` | Done | 302, host allowlist, click logging |

---

## 3. Trust defects (P0)

| # | Defect | Location |
|---|---|---|
| 1 | Canonical collapses every page to `/` | `app/layout.tsx:34` |
| 2 | Provider checks compare UUID to slug — always false | `app/models/[slug]/page.tsx:208,214` |
| 3 | Outbound links bypass `/go/`; `entity.offerId` unused | `app/models/[slug]/page.tsx:146,156,166,176,290,300` |
| 4 | Comparison titles generated from slugs | `app/compare/page.tsx:139` |
| 5 | One generic timestamp for score, verification, provider sync | model template |
| 6 | `—` conflates unknown / N/A / unverified | model + category templates |

Defect 1 outranks the brand issue: it tells search engines that 20+ pages are duplicates of the homepage.

---

## 4. Sprint sequence

| Sprint | Goal | Exit gate |
|---|---|---|
| **0** | One source of truth | Push succeeds; Vercel builds `main`; live site says FreeRank |
| **1** | Trust P0s | Correct canonical per route; readable comparison titles; `/go/` on every external action; three separate timestamps; legend for `—` |
| **1.5** | Brand slice | Brand assets wired (icon, favicon, OG, tokens); header uses SVG mark; palette consolidated to brand-assets mint; doc 12 consolidated |
| **1.6** | UI refactor | shadcn/ui (base) replaces HeroUI; shared shell (header/footer/breadcrumbs/providers); score chip, rank movement, free-tier matrix, entity card; leaderboard/category/compare/changes/model pages rebuilt; HeroUI removed from code and CSS |
| **2** | Real data | Migrations committed; `db:seed` runs; score module with tests; idempotent ingestion; snapshot + cron |
| **3** | Catalogue | 30 verified entities; category intros + 3 FAQs each; 20 alternatives; search + URL-synced filters |
| **4** | Release gate | Sitemap/robots/JSON-LD/`llms.txt`; CI green; Lighthouse ≥95; security checklist; restore test |

Sprint 1 is deliberately before Sprint 2: publishing more fixture-driven pages before the canonical and provenance defects are fixed multiplies the damage.

---

## 5. Scope-drift register

| Decision | Spec | Shipped | Action |
|---|---|---|---|
| Category route | `/free-ai/[category]` | `/categories/[slug]` | Document the choice; 301 from the spec path if ever published |
| Comparison pages | Phase 3 | live now | Keep; mark as ahead of plan |
| `/changes` | Phase 3 | live now | Keep; mark as ahead of plan |

---

## 6. Definition of Done

Phase 2 completes when the acceptance table in `09-build-spec.md` passes **with evidence**, not when the homepage deploys. Specifically: 100 published entities, 4 hubs, 20 alternatives, traceable free-tier facts, an explainable score, append-only daily snapshots, and passing performance, accessibility, security and restore checks.
