# 09 — Build Spec (Phases 0–2)

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09
**Scope:** Everything needed to go from empty repo to a live, automated, 100-page MVP. No monetization (Phase 3), no accounts, no i18n content.

---

## 1. Scope

### In

- Next.js 16 + TypeScript + Tailwind v4 + HeroUI v3
- **Mock-first dev: MSW + fixture repository (`pnpm dev:mock` runs with no DB)**
- Neon Postgres + Drizzle + Zod
- Ingestion: OpenRouter, Hugging Face, GitHub
- Free Score v1 + daily snapshots
- GitHub Actions cron at 12:00 UTC
- 100 entity pages, 4 category hubs, leaderboard, 20 alternatives pages
- Search, filters, history chart
- `/go/[offerId]` redirect + click logging
- Sitemap, robots, JSON-LD, OG images
- Thin admin for free-tier facts

### Out

Affiliate activation, compare pages, sponsors, newsletter, `/partners`, accounts, ratings, UGC, i18n content, public API, second hub.

---

## 2. Repo layout

```
freemodelindex/
├── apps/
│   └── web/
│       ├── app/
│       │   ├── (marketing)/
│       │   │   ├── page.tsx
│       │   │   ├── about/page.tsx
│       │   │   ├── editorial-policy/page.tsx
│       │   │   ├── privacy/page.tsx
│       │   │   └── terms/page.tsx
│       │   ├── (directory)/
│       │   │   ├── free-ai/[category]/page.tsx
│       │   │   ├── models/[slug]/page.tsx
│       │   │   ├── leaderboard/page.tsx
│       │   │   └── alternatives/[slug]/page.tsx
│       │   ├── admin/
│       │   │   ├── layout.tsx
│       │   │   ├── page.tsx
│       │   │   └── entities/[id]/page.tsx
│       │   ├── go/[offerId]/route.ts
│       │   ├── api/
│       │   │   ├── revalidate/route.ts
│       │   │   ├── og/[slug]/route.tsx
│       │   │   └── health/route.ts
│       │   ├── sitemap.ts
│       │   ├── robots.ts
│       │   ├── layout.tsx
│       │   └── globals.css
│       ├── components/
│       │   ├── ui/            # HeroUI wrappers + custom primitives
│       │   └── layout/        # header, footer, mobile nav
│       ├── features/
│       │   ├── models/        # schema, queries, service, components
│       │   ├── categories/
│       │   ├── leaderboard/
│       │   ├── alternatives/
│       │   ├── search/
│       │   ├── calculator/    # Phase 1 only
│       │   ├── offers/
│       │   └── traffic/
│       ├── lib/
│       │   ├── env.ts
│       │   ├── cache-tags.ts
│       │   ├── seo.ts
│       │   ├── jsonld.ts
│       │   ├── analytics.ts
│       │   ├── format.ts
│       │   └── flags.ts
│       ├── data/seed/         # fixtures = single source of truth
│       ├── mocks/             # MSW handlers, worker, provider, scenarios
│       ├── db/
│       │   ├── schema.ts
│       │   ├── client.ts
│       │   ├── migrations/
│       │   └── seed.ts
│       ├── scripts/
│       │   ├── ingest.ts
│       │   ├── score.ts
│       │   └── snapshot.ts
│       ├── public/
│       ├── next.config.ts
│       ├── tailwind.config.ts  # v4: mostly CSS-first, keep minimal
│       ├── tsconfig.json
│       └── package.json
├── packages/
│   ├── scoring/               # pure functions + tests
│   └── ingest/                # providers + normalizers
├── .github/workflows/
│   ├── ci.yml
│   └── ingest.yml
├── docs/
│   ├── adr/
│   └── model-eval.md
├── AGENTS.md
├── DESIGN.md
├── ARCHITECTURE.md
├── DEPENDENCIES.md
└── README.md
```

**Why `apps/web` now?** One extra folder costs nothing and makes the Phase 6 Turborepo split a move, not a rewrite.

---

## 3. Environment

`.env.example`:

```bash
# App
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NODE_ENV="development"

# Data mode — "mock" reads data/seed/*.json, "db" uses Neon
DATA_MODE="mock"
NEXT_PUBLIC_MSW_ENABLED="true"   # dev only; must be false in production

# Database
DATABASE_URL="postgres://user:pass@host/db?sslmode=require"

# Revalidation
REVALIDATE_SECRET="generate-32-bytes"

# Ingestion
OPENROUTER_API_KEY=""
GITHUB_TOKEN=""            # optional, raises rate limit to 5000/h
HF_TOKEN=""                # optional

# Email (Phase 1 waitlist)
RESEND_API_KEY=""
RESEND_FROM="hello@example.com"

# Observability
NEXT_PUBLIC_UMAMI_ID=""
SENTRY_DSN=""

# Admin (Phase 2)
ADMIN_PASSWORD=""
```

`lib/env.ts` validates with Zod at boot. Server-only vars never prefixed `NEXT_PUBLIC_`.

---

## 4. Database schema

### 4.1 Enums

```ts
export const entityType = pgEnum("entity_type", ["model", "tool"]);
export const hostingType = pgEnum("hosting_type", ["downloadable", "cloud", "inbuilt"]);
export const entityStatus = pgEnum("entity_status", ["draft", "published", "archived"]);
export const offerStatus = pgEnum("offer_status", ["direct", "affiliate", "sponsored", "paused"]);
export const subscriberStatus = pgEnum("subscriber_status", ["pending", "confirmed", "unsubscribed"]);
export const scoreEventType = pgEnum("score_event_type", [
  "free_tier_changed", "price_changed", "license_changed", "provider_outage",
  "benchmark_update", "methodology_change", "entity_added", "entity_removed",
  "manual_correction",
]);
```

### 4.2 Tables

```ts
// db/schema.ts
import {
  pgTable, pgEnum, uuid, text, integer, bigint, boolean, timestamp,
  date, jsonb, numeric, index, uniqueIndex,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const providers = pgTable("providers", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  websiteUrl: text("website_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const entities = pgTable("entities", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  type: entityType("type").notNull(),
  categoryId: uuid("category_id").notNull().references(() => categories.id),
  providerId: uuid("provider_id").references(() => providers.id),
  description: text("description"),
  websiteUrl: text("website_url"),
  logoUrl: text("logo_url"),

  hosting: hostingType("hosting").notNull(),
  license: text("license"),
  commercialUse: boolean("commercial_use"),
  params: text("params"),              // "30.5B total / 3.3B active"
  contextWindow: integer("context_window"),
  paidPriceMonthly: numeric("paid_price_monthly", { precision: 10, scale: 2 }),
  priceCheckedAt: timestamp("price_checked_at", { withTimezone: true }),

  status: entityStatus("status").notNull().default("draft"),
  score: numeric("score", { precision: 5, scale: 2 }),
  scoreVersion: text("score_version"),
  rank: integer("rank"),
  rankPrev: integer("rank_prev"),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("entities_category_idx").on(t.categoryId),
  index("entities_status_idx").on(t.status),
  index("entities_score_idx").on(t.score),
]);

export const freeTierFacts = pgTable("free_tier_facts", {
  entityId: uuid("entity_id").primaryKey().references(() => entities.id, { onDelete: "cascade" }),
  allowance: text("allowance"),                 // "3 videos/month, 1 min each"
  watermark: boolean("watermark"),
  resolutionCap: text("resolution_cap"),        // "720p"
  rateLimit: text("rate_limit"),                // "10 req/min"
  creditReset: text("credit_reset"),            // "daily" | "monthly" | "one-time"
  signupRequired: boolean("signup_required"),
  commercialRights: text("commercial_rights"),  // "allowed" | "not_allowed" | "public_only"
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  sourceUrl: text("source_url"),
  notes: text("notes"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const metricsDaily = pgTable("metrics_daily", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  entityId: uuid("entity_id").notNull().references(() => entities.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  // raw inputs
  tokens: bigint("tokens", { mode: "number" }),
  downloads: bigint("downloads", { mode: "number" }),
  likes: integer("likes"),
  stars: integer("stars"),
  elo: integer("elo"),
  aaIndex: numeric("aa_index", { precision: 6, scale: 2 }),
  // computed snapshot (source of truth for history)
  score: numeric("score", { precision: 5, scale: 2 }),
  scoreVersion: text("score_version").notNull(),
  rank: integer("rank"),
  categoryRank: integer("category_rank"),
  catalogSize: integer("catalog_size"),
  categorySize: integer("category_size"),
  breakdown: jsonb("breakdown"),
  inputs: jsonb("inputs"),                 // normalized inputs used — audit trail
  isCorrected: boolean("is_corrected").notNull().default(false),
  source: text("source").notNull(),        // "computed" for snapshot-only rows
  ingestedAt: timestamp("ingested_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("metrics_entity_date_idx").on(t.entityId, t.date),
  index("metrics_date_idx").on(t.date),
  index("metrics_rank_idx").on(t.date, t.rank),
]);

export const scoreEvents = pgTable("score_events", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  entityId: uuid("entity_id").references(() => entities.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  type: scoreEventType("type").notNull(),
  severity: text("severity").notNull().default("info"), // info | notable | major
  title: text("title").notNull(),
  detail: jsonb("detail"),
  sourceUrl: text("source_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("score_events_entity_idx").on(t.entityId, t.date),
  index("score_events_date_idx").on(t.date),
]);

export const catalogDaily = pgTable("catalog_daily", {
  date: date("date").primaryKey(),
  published: integer("published").notNull(),
  added: integer("added").notNull(),
  removed: integer("removed").notNull(),
  medianScore: numeric("median_score", { precision: 5, scale: 2 }),
});

export const benchmarks = pgTable("benchmarks", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  entityId: uuid("entity_id").notNull().references(() => entities.id, { onDelete: "cascade" }),
  name: text("name").notNull(),              // "MMLU-Pro", "HumanEval", "SWE-bench"
  score: numeric("score", { precision: 7, scale: 2 }).notNull(),
  unit: text("unit").notNull().default("%"), // "%" | "elo" | "tokens/s"
  sourceUrl: text("source_url"),
  asOf: date("as_of").notNull(),
}, (t) => [
  uniqueIndex("benchmarks_entity_name_idx").on(t.entityId, t.name),
  index("benchmarks_name_idx").on(t.name),
]);

// Phase 3 — free vs paid tier comparison
export const paidTiers = pgTable("paid_tiers", {
  id: uuid("id").primaryKey().defaultRandom(),
  entityId: uuid("entity_id").notNull().references(() => entities.id, { onDelete: "cascade" }),
  name: text("name").notNull(),               // "Pro", "Team"
  priceMonthly: numeric("price_monthly", { precision: 10, scale: 2 }),
  priceAnnual: numeric("price_annual", { precision: 10, scale: 2 }),
  limits: jsonb("limits"),                    // credits, resolution, seats
  features: jsonb("features"),
  sourceUrl: text("source_url"),
  checkedAt: timestamp("checked_at", { withTimezone: true }),
});

// Phase 3 — curated head-to-head pages with an editorial verdict
export const comparisonPages = pgTable("comparison_pages", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),      // "qwen3-coder-vs-deepseek-v3"
  aId: uuid("a_id").notNull().references(() => entities.id, { onDelete: "cascade" }),
  bId: uuid("b_id").notNull().references(() => entities.id, { onDelete: "cascade" }),
  verdict: text("verdict"),                   // "Choose A if… Choose B if…"
  status: entityStatus("status").notNull().default("draft"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const offers = pgTable("offers", {
  id: uuid("id").primaryKey().defaultRandom(),
  entityId: uuid("entity_id").notNull().references(() => entities.id, { onDelete: "cascade" }),
  vendor: text("vendor").notNull(),
  destinationUrl: text("destination_url").notNull(),
  affiliateUrl: text("affiliate_url"),
  program: text("program"),
  commissionType: text("commission_type"),
  status: offerStatus("status").notNull().default("direct"),
  disclosureRequired: boolean("disclosure_required").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const clicks = pgTable("clicks", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  offerId: uuid("offer_id").notNull().references(() => offers.id, { onDelete: "cascade" }),
  pagePath: text("page_path").notNull(),
  country: text("country"),
  referrer: text("referrer"),
  sessionHash: text("session_hash"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("clicks_offer_idx").on(t.offerId, t.createdAt),
  index("clicks_created_idx").on(t.createdAt),
]);

export const sponsors = pgTable("sponsors", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slot: text("slot").notNull(),          // category slug | "leaderboard"
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  status: text("status").notNull().default("draft"),
  amount: numeric("amount", { precision: 10, scale: 2 }),
  contactEmail: text("contact_email"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const subscribers = pgTable("subscribers", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  status: subscriberStatus("status").notNull().default("pending"),
  source: text("source"),
  consentAt: timestamp("consent_at", { withTimezone: true }),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const redirects = pgTable("redirects", {
  id: uuid("id").primaryKey().defaultRandom(),
  fromPath: text("from_path").notNull().unique(),
  toPath: text("to_path").notNull(),
  statusCode: integer("status_code").notNull().default(301),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const flags = pgTable("flags", {
  name: text("name").primaryKey(),
  enabled: boolean("enabled").notNull().default(false),
  rollout: integer("rollout").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ingestionRuns = pgTable("ingestion_runs", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  source: text("source").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  status: text("status").notNull(),      // running | ok | failed
  rows: integer("rows"),
  error: text("error"),
});
```

### 4.3 Rules

- Migrations forward-only, additive-first.
- `entities.slug` immutable; changes go to `redirects`.
- `metricsDaily` unique per `(entity_id, date)` — ingestion upserts.
- `clicks` has no PII; `sessionHash` = SHA-256(salt + session id).
- Delete entity → cascade facts/metrics/offers; keep `clicks` history only if needed (currently cascades).

---

## 5. Free Score v1

### 5.1 Formula

The [local v1 preview](20-refactor-roadmap.md#phase-1-and-2-development-checkpoint) follows §5.2 for missing inputs. Its neutral midpoint supersedes the conflicting fallback examples in the original design table below. Commercial clicks are always excluded.

```
score = 100 × (0.35·Q + 0.25·P + 0.20·S + 0.10·R + 0.10·C)
```

| Component | Weight | Inputs | Fallback |
|---|---|---|---|
| Q — Quality | 35% | LM Arena Elo (60%), Artificial Analysis index (40%) | category median |
| P — Popularity | 25% | OpenRouter tokens (50%), HF downloads (30%), GitHub stars (20%) | 0 |
| S — Savings | 20% | paid price ÷ estimated free value, capped at 3× | neutral 0.5 |
| R — Reliability | 10% | manual 0–1 (uptime, incidents) | 0.7 |
| C — Community | 10% | 7-day views + 3×saves + clicks | redistribute to Q/P |

### 5.2 Normalization

```ts
function normalize(values: number[]): (v: number) => number {
  // z-score within category, clip ±3, map to 0..1
  const mean = avg(values);
  const sd = stdev(values) || 1;
  return (v) => (clamp((v - mean) / sd, -3, 3) + 3) / 6;
}
```

- All counts are `log1p()` before normalization.
- If a category has < 5 entities with a metric, use the global median as the mean.
- Missing value → component = 0.5 (neutral), never 0.
- Community cold start: if total internal signals < 100, use `Q += 0.06`, `P += 0.04`, `C = 0`.

### 5.3 Output

```ts
type ScoreResult = {
  score: number;          // 0..100, 1 decimal
  version: "v1";
  breakdown: {
    quality: number; popularity: number; savings: number;
    reliability: number; community: number;
  };
  inputs: Record<string, number | null>;
};
```

Store `score`, `score_version`, `breakdown`, `inputs`, `rank`, `category_rank` in `metrics_daily`; mirror the latest values to `entities` as a read cache.

### 5.4 Ranking & diversity

1. Sort by score desc, tie-break by popularity desc, then name asc.
2. **Diversity rule:** max 3 entities per provider in the top 10; the 4th+ shifts down until the rule holds.
3. `rankPrev` = yesterday's rank; movement = `rankPrev - rank`.
4. Also store `category_rank`, `catalog_size`, `category_size` in the snapshot.
5. `entities.score / rank / rankPrev` are a **read cache** of the latest snapshot. `metrics_daily` is the source of truth; never compute history from the entity row.

### 5.5 History & rank attribution

**Yes — keep history permanently.** Movement is the product, and "why did it move?" is the trust feature. A rank number without a reason is a rumour.

#### 5.5.1 What we store

| Layer | Where | Retention |
|---|---|---|
| Raw inputs (tokens, downloads, stars, Elo, AA index) | `metrics_daily` | 13 months, then nulled |
| Daily score snapshot (score, breakdown, inputs, rank, category rank, catalog size, score version) | `metrics_daily` | Forever |
| Score-affecting events | `score_events` | Forever |
| Catalog totals per day | `catalog_daily` | Forever |
| Raw API payloads | `ingestion_runs` error/metadata only | 30 days |

Size: 500 entities × 365 days ≈ 182k rows/year ≈ 25–40 MB with indexes. Neon free tier is 0.5 GB. Even 5,000 entities fits ~2 years before rollups.

#### 5.5.2 The five causes of a rank drop

| Cause | Example | Detectable from |
|---|---|---|
| 1. Own score fell | tokens −62%, free tier cut | breakdown delta |
| 2. Peers improved | 15 models gained more | peer score deltas |
| 3. New entrants | 21 new models above it | catalog diff |
| 4. Exits / rule changes | provider-cap reshuffle | catalog diff + rules |
| 5. Methodology change | weights v1 → v2 | `score_version` |

**Most big drops are relative, not absolute.** A directory growing from 100 to 500 entries pushes old #1s down with no quality change. If the UI doesn't say so, users misread it — and blame the ranking.

#### 5.5.3 Attribution (deterministic, computed on read)

Sequential decomposition between two snapshot dates:

```
rank0 = rank at t0
A = rerank(catalog@t0, own@t1, peers@t0, rules@t0)
B = rerank(catalog@t0, all@t1,         rules@t0)
C = rerank(catalog@t1, all@t1,         rules@t0)
D = rerank(catalog@t1, all@t1,         rules@t1)   // = rank1

own      = A - rank0
peers    = B - A
catalog  = C - B
rules    = D - C
placesLost = rank1 - rank0 = own + peers + catalog + rules
```

Positive = pushed down. Order is fixed and documented; it is an explanation, not a causal claim. Cache per `(entity, window)` in ISR.

Worked example:

> **#1 → #35 in 30 days.** Score 91.4 → 78.2.
> - Own −8: Popularity −9.8 (tokens −62%), Quality −2.1.
> - Peers −15: 15 models improved more.
> - Catalog −11: 21 new models entered above it.
> - Rules 0.
> - Event: free tier changed Nov 28 — rate limit 60 → 10 req/min.
>
> Verdict: mostly relative plus a real usage decline. Not a data error.

#### 5.5.4 UI surfaces

| Surface | What it shows |
|---|---|
| Leaderboard | 1d / 7d / 30d / 90d movement + sparkline |
| Entity page | Rank chart, component chart, "Why did this change?" panel |
| Category page | Top 5 movers up/down |
| Home | Biggest movers today |
| `/changes` (Phase 3) | Reverse-chronological event feed |
| `/models/[slug].md` | Dated rank-history table for LLMs |

#### 5.5.5 Guardrails

- **Append-only.** Never update a past snapshot's score/rank. Corrections create a `manual_correction` event, set `is_corrected`, and recompute forward.
- **Version every row.** `score_version` on each snapshot. A version change breaks the chart line and emits a `methodology_change` event. Without this, the trend line lies.
- **No backfill.** History starts at launch. Show "tracking since <date>". Never fabricate.
- **Anomaly alert.** |Δscore| > 15 or |Δrank| > 20 in 24h → flag, alert, review within 24h. If one source dropped > 80% while others are stable, hold the snapshot and keep yesterday's data (same policy as §7).
- **Atomic snapshot.** Scores, ranks, catalog stats, and events are written in one transaction. Never a half-ranked day.

### 5.6 Test cases (`packages/scoring/*.test.ts`)

| # | Case | Expected |
|---|---|---|
| 1 | All inputs identical across 5 entities | each score = 50.0 |
| 2 | Missing Elo | uses category median; score within ±2 of the with-Elo case |
| 3 | Tokens ×10 for one entity | popularity component increases, never decreases |
| 4 | Same inputs, same version, run twice | byte-identical output |
| 5 | Provider has 5 of top 10 | no more than 3 in final top 10 |
| 6 | Community signals = 0 | weights rebalance to 0.41 / 0.29 / 0.20 / 0.10 |
| 7 | Score change > 15 points day-over-day | emits anomaly warning |
| 8 | #1 → #35 with 21 entrants + 15 peers improving | `own + peers + catalog + rules = 34` |
| 9 | Score version changes v1 → v2 | snapshot keeps both versions; chart breaks line; `methodology_change` event |
| 10 | Same day re-run | identical snapshot, no duplicate row, ranks stable |

---

## 6. Data source contracts

### 6.1 OpenRouter (CC BY 4.0 — attribution required)

```
GET https://openrouter.ai/api/v1/models
```

| Field | Maps to |
|---|---|
| `id` | `entities.slug` (normalized) |
| `name` | `entities.name` |
| `context_length` | `entities.context_window` |
| `pricing.prompt`, `pricing.completion` | free if both `"0"` |
| `architecture.modality` | `entities.type` heuristic |
| `top_provider.name` | `providers.name` |

- Usage/tokens: rankings endpoint (verify current path before build).
- Store raw payload in `ingestion_runs` metadata for debugging.
- Attribution: footer link "Model data by OpenRouter (CC BY 4.0)".

### 6.2 Hugging Face

```
GET https://huggingface.co/api/models?sort=downloads&direction=-1&limit=100
```

| Field | Maps to |
|---|---|
| `id` | match to entity by normalized name |
| `downloads` | `metricsDaily.downloads` |
| `likes` | `metricsDaily.likes` |
| `tags` (`license:*`) | `entities.license` |
| `lastModified` | freshness check |

### 6.3 GitHub

```
GET https://api.github.com/repos/{owner}/{repo}
```

| Field | Maps to |
|---|---|
| `stargazers_count` | `metricsDaily.stars` |
| `pushed_at` | activity signal |
| `license.spdx_id` | `entities.license` |

- 60 req/h unauthenticated, 5,000/h with `GITHUB_TOKEN`.
- Store repo mapping in a static `data/repos.json` (entity slug → owner/repo).

### 6.4 Matching rules

- Normalize: lowercase, strip provider prefix, replace non-alphanumerics with `-`.
- Manual override table `data/aliases.json` for mismatches.
- Unmatched rows → `ingestion_runs.status = "partial"` + report, never silently dropped.

### 6.5 Benchmarks (curated, sparse)

Comparison pages need performance data, but benchmarks are sparse and change at different cadences.

| Rule | Why |
|---|---|
| Store only published scores with `source_url` + `as_of` | Auditability |
| Cap at 3 benchmarks in Phase 2 (coding, reasoning, math) | Readability |
| Never infer or interpolate a missing score | A guess is worse than "—" |
| One row per `(entity, benchmark)`; update in place | No duplicate history needed |
| Show the benchmark name and unit, not a composite | Avoid fake precision |

Sources: LM Arena (Elo), Artificial Analysis (index), vendor papers (HumanEval, SWE-bench, MMLU-Pro). Ingestion is manual/scripted, not part of the daily cron.

---

## 7. Ingestion pipeline

```
1. start run  → ingestion_runs(status=running)
2. fetch      → per source, with retry (3×, exponential backoff)
3. validate   → Zod; reject entire batch on mismatch
4. normalize  → canonical entity + metric rows
5. upsert     → metrics_daily ON CONFLICT (entity_id, date) DO UPDATE
6. compute    → Free Score v1 + component breakdown for all published entities
7. rank       → global + category ranks, diversity rule, catalog size
8. snapshot   → one transaction: metrics_daily (score, breakdown, inputs,
                ranks, score_version) + catalog_daily + score_events
                (entity added/removed, free-tier/price/license changes vs yesterday)
9. revalidate → POST /api/revalidate { tags: ["leaderboard","models","changes"] }
10. finish    → ingestion_runs(status=ok, rows=n)
```

**Failure policy:** any step fails → status `failed`, alert, leave yesterday's data live. Re-run is idempotent.

**Timeout:** 10 minutes. Partial source failure allowed if ≥ 1 source succeeds; mark `partial`.

### Cron (`.github/workflows/ingest.yml`)

```yaml
name: daily-ingest
on:
  schedule: [{ cron: "0 12 * * *" }]
  workflow_dispatch:
concurrency: { group: ingest, cancel-in-progress: false }
jobs:
  ingest:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter @fmi/ingest run ingest
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
          OPENROUTER_API_KEY: ${{ secrets.OPENROUTER_API_KEY }}
          GITHUB_TOKEN: ${{ secrets.GH_TOKEN }}
      - run: pnpm --filter @fmi/scoring run snapshot
        env: { DATABASE_URL: ${{ secrets.DATABASE_URL }} }
      - run: |
          curl -sf -X POST "${{ secrets.SITE_URL }}/api/revalidate" \
            -H "x-revalidate-secret: ${{ secrets.REVALIDATE_SECRET }}" \
            -d '{"tags":["leaderboard","models"]}'
```

---

## 8. Routes & rendering

| Route | Rendering | Revalidate | Notes |
|---|---|---|---|
| `/` | Static + ISR | 1 h | Top movers, categories |
| `/free-ai/[category]` | SSG + ISR | 1 h | `generateStaticParams` |
| `/models/[slug]` | SSG + ISR | 1 h | 100 pages prebuilt |
| `/models/[slug].md` | Dynamic (rewrite) | 1 h | Markdown twin for LLMs/AEO |
| `/leaderboard` | ISR | 1 h | `revalidateTag("leaderboard")` |
| `/alternatives/[slug]` | SSG + ISR | 24 h | 20 pages |
| `/about`, `/privacy`, `/terms`, `/editorial-policy` | Static | — | — |
| `/go/[offerId]` | Dynamic | none | 302, rate-limited |
| `/api/revalidate` | Dynamic | none | Secret header |
| `/api/og/[slug]` | Dynamic (edge) | CDN | `ImageResponse` |
| `/api/health` | Dynamic | none | DB ping |
| `/sitemap.xml` | Dynamic | 1 h | Published only |
| `/robots.txt` | Static | — | — |
| `/admin/*` | Dynamic | none | Auth required |

**Rules:** no `cookies()`/`headers()` in public pages; `"use client"` only in leaf widgets.

---

## 8.1 Client state & data fetching

**Decision: no React Query / SWR in Phases 0–2.**

Pages are SSG/ISR — the server sends HTML with data. A client cache would duplicate the route cache and add ~13 KB to a 100 KB budget.

| Need | Tool | Cost |
|---|---|---|
| Page data | Server Components + ISR | 0 KB |
| Filters / sort / page | URL `searchParams` | 0 KB |
| Instant search | Fuse.js over a preloaded index | ~4 KB |
| Mutations | Server Actions + `useActionState` | 0 KB |
| Optimistic UI | `useOptimistic` (React 19) | 0 KB |
| Click logging | `navigator.sendBeacon` | 0 KB |
| Global UI state | React Context | 0 KB |

**Add a client cache only when two or more are true:** 3+ screens share a client endpoint; cross-page optimistic updates; infinite scroll with cache restore; polling/live dashboards; offline mutation queue; a mobile app shares the API. Earliest realistic phase: **5**.

Full reasoning + ADR: `11-state-and-data-fetching.md`.

---

## 8.2 Authentication

**Public site: no login.** Every page is crawlable and usable without an account.

| Surface | Auth | Why |
|---|---|---|
| Public pages | None | SEO/AEO, zero friction |
| Saved stack | `localStorage` + shareable URL | No account needed |
| Newsletter | Email + double opt-in | Identity without a password |
| Admin | Single password → signed HTTP-only cookie (7 days) | One operator |
| Future accounts (Phase 6, Pro) | **Google OAuth via Auth.js** | One-click; no password to store |
| Alerts-only accounts (Phase 5) | Magic link via Resend | Lower friction than OAuth |

**Never in Phases 0–4:** user table, passwords, OAuth, password reset, email verification, profile pages.

**If accounts are added later:** Google OAuth for Pro; magic link for alerts-only; passwords never (support burden + breach risk). Entitlements are checked server-side in one `requirePro()` helper — a client flag is never trusted.

---

## 9. Cache tags

`lib/cache-tags.ts`:

```ts
export const TAGS = {
  models: "models",
  model: (slug: string) => `model:${slug}`,
  category: (slug: string) => `category:${slug}`,
  leaderboard: "leaderboard",
  changes: "changes",
  offers: "offers",
} as const;
```

- Cron revalidates `leaderboard` + `models` + `changes` + affected `category:*`.
- Admin edits revalidate `model:<slug>` + `category:<slug>`.
- Never inline a tag string.

---

## 10. Page templates

### 10.1 Entity page (`/models/[slug]`)

Order (all server-rendered):

1. Breadcrumb
2. H1 + provider + logo
3. **Answer box** (first 100 words): "X is a free Y with Z. Free Score: N/100."
4. Score ring + rank + movement + last updated
5. Free-tier reality table (8 fields + source + verified date)
6. Specs table (params, context, license, hosting, commercial use)
7. Usage & benchmarks (tokens, downloads, stars, Elo)
8. Score breakdown (5 bars)
9. Rank history chart + component chart (dynamic import)
10. "Why did this change?" panel — 4-way attribution + events in window
11. 3–5 alternatives (internal links)
12. Paid upgrade block (Phase 3 — placeholder now)
13. Sources + methodology link

Metadata:

```
title: `${name} — Free Score ${score}/100 | FreeRank`
description: `${name} is a ${hosting} ${type} by ${provider}. Free tier: ${allowance}. Score ${score}/100, ranked #${rank}. Updated ${date}.`
```

### 10.2 Category hub

- H1: "Free {Category} AI Models & Tools"
- Intro (150 words, unique)
- Filters (hosting, license, commercial use) — URL-synced
- Leaderboard table/cards
- "How we rank" block
- FAQ (3 questions, real answers)

### 10.3 Leaderboard

- H1 + timestamp ("Updated 12:00 UTC · 17:30 IST")
- Top 3 highlighted
- Table: rank, movement, name, category, score, free-tier summary
- Trend windows: 24h / 7d / 30d / 90d
- Filter by category
- Explanation of score

### 10.4 Alternatives page

- H1: "Free Alternatives to {Paid Tool}"
- Answer box: top 3 free picks + why
- Comparison table (free vs paid limits)
- 5–8 alternatives with score
- "When to pay" honest section

### 10.5 Comparison pages

Four types, one table component:

| Type | Route | Question it answers | Phase |
|---|---|---|---|
| Free vs free | `/compare/[a]-vs-[b]` | Which free model should I use? | 2 component / 3 pages |
| Free vs paid, same product | `/compare/[a]-free-vs-paid` | Is Pro worth it? | 3 |
| Paid vs free alternative | `/alternatives/[paid-tool]` | What replaces X? | 2 |
| Stack vs stack | `/calculator?stack=…` | How much do I save? | 1 |

**Why comparison matters more when everything is free:** price can't differentiate. Users choose on constraints — quality, limits, rights, hosting. The directory lists; the comparison decides.

**Rows (show 10 by default, expand to all):**

| Group | Rows |
|---|---|
| Cost | free allowance, paid price, overage, $/1M tokens |
| Performance | Elo, AA index, top benchmark, context window, speed |
| Limits | rate limit, credits, resolution/duration, watermark, queue |
| Rights | commercial use, output ownership, license, attribution |
| Ops | hosting, self-host, offline, privacy, API |
| Reliability | uptime/incidents, downloads/stars, docs |

**Page order:**

1. H1: "A vs B: Free Tier, Quality & Limits (2026)"
2. Answer box: "Choose A if… Choose B if…" — no single winner
3. Verdict badges: Best quality / Best free tier / Best for commercial use
4. Table, grouped, sticky first column, differences highlighted
5. Free vs paid block (if a paid tier exists)
6. "When to pay" honest section
7. Related comparisons
8. Sources + methodology + as-of

**Rules:**

- **No single winner without a use case.** "It depends" is the honest answer; give the two conditions.
- **Missing data is "—", never 0.** A missing watermark field is not "no watermark".
- **Same as-of window.** Don't compare a 2025 benchmark with a 2026 price.
- **Highlight differences, not all values.** Equal rows collapse by default.
- **Cap multi-compare at 4.** More is unreadable on mobile.
- **Canonical pair order.** `a-vs-b` alphabetical; `b-vs-a` → 301.
- **Thin-page threshold.** Fewer than 3 meaningful differences, or stale data → `noindex`.
- **No paid placement in ordering.** Sponsors get a labeled slot, never a rank change.

**Scale:** 100 entities → 4,950 pairs. Never generate all. Curate 20 in Phase 2, 50 in Phase 3, programmatic in Phase 4 behind the thin-page threshold.

**Schema:** `benchmarks` (sparse, per source), `paid_tiers` (free vs paid), `comparison_pages` (curated slug + verdict + status).

---

## 11. SEO / AEO implementation

### 11.1 Metadata helper

`lib/seo.ts` exports `buildMetadata({ title, description, path, image })` with canonical + OG + Twitter card.

### 11.2 JSON-LD

Entity:

```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "...",
  "applicationCategory": "DeveloperApplication",
  "operatingSystem": "Web",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
  "aggregateRating": null
}
```

- `aggregateRating` only when real ratings exist.
- `ItemList` on hubs/leaderboard.
- `BreadcrumbList` on entity/alternatives.

### 11.3 AEO

- Answer box in first 100 words on every entity/hub/alternatives page.
- Every number has a date.
- `public/llms.txt` listing key routes + methodology.
- `robots.ts` allows GPTBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot; disallows `/go/`, `/admin/`, `/api/`.
- Comparison tables in raw HTML.

### 11.4 Sitemap

- Include only `status = published`.
- `lastModified` = `max(entities.updated_at, latest metrics date)`.
- Exclude `/go/`, `/admin/`, `/api/`.

---

## 12. Admin (thin)

Routes: `/admin` (list), `/admin/entities/[id]` (edit).

Fields editable: free-tier facts, description, license, commercial use, status, aliases, offer URLs.

Actions: save (revalidate tags), publish/unpublish, trigger revalidate, view ingestion runs.

Auth: single password (`ADMIN_PASSWORD`) → signed HTTP-only cookie, 7-day expiry. No user table in Phase 2.

---

## 13. CI (`.github/workflows/ci.yml`)

```yaml
name: ci
on: [pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm typecheck
      - run: pnpm lint
      - run: pnpm test
      - run: pnpm build
      - run: pnpm size-limit
      - run: pnpm audit --audit-level=high
```

Lighthouse CI runs on the preview URL (separate job, `treosh/lighthouse-ci-action`), budgets from `lighthouserc.json`:

```json
{
  "ci": {
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.95 }],
        "largest-contentful-paint": ["error", { "maxNumericValue": 2000 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.05 }]
      }
    }
  }
}
```

---

## 14. Session plan

### Session 1 — Foundations (60–90 min)

1. `pnpm create next-app` (TS, Tailwind, App Router, no src dir)
2. Add HeroUI free + tokens + `globals.css` (see `15-design-system.md`)
3. Folder structure + `lib/env.ts` + `lib/cache-tags.ts`
4. Zod schemas + `data/seed/*.json` (24 entities) + contract test
5. Repository interface + `mock-repository` + `db-repository` stub
6. **MSW: handlers, browser worker, node server, provider, scenario toolbar** (see `10-msw-mock-first.md`)
7. `db/schema.ts` (no DB connection yet)
8. `/go/[offerId]` route with fixture offers
9. `AGENTS.md`, `DESIGN.md`, `ARCHITECTURE.md`
10. CI: typecheck + lint + test + `build:mock`
11. Landing page + calculator stub
12. `package.json` author + `"license": "UNLICENSED"`; footer copyright (`14-naming-and-brand.md` §11)

**Done when:** `pnpm dev:mock` renders the full UI on a machine with **no `.env` and no database**, deployed preview works, Lighthouse ≥ 95, CI green.

### Session 2 — Data (2–3 h)

1. Neon project + `DATABASE_URL`
2. `db:migrate` + seed categories/providers
3. `packages/ingest` OpenRouter provider
4. `packages/scoring` Free Score + tests
5. `scripts/ingest.ts` + `scripts/snapshot.ts`
6. GitHub Actions cron + `/api/revalidate`
7. Verify: run twice → no duplicates, scores stable

### Session 3 — Pages (4–5 h)

1. Entity page + metadata + JSON-LD
2. Category hubs (4) + filters
3. Leaderboard + movement
4. Alternatives pages (20) + reusable comparison table
5. Search (client index) + history chart
6. Sitemap + robots + `llms.txt`
7. 100 entities seeded/published

> Full `/compare/[a]-vs-[b]` pages, paid tiers, and multi-select are Phase 3. Phase 2 ships the table component and the free-vs-paid block.

### Session 4 — Admin & QA (2–3 h)

1. Admin list/edit + auth
2. Lighthouse fixes on all templates
3. E2E: calculator, search, `/go/`, 404
4. Accessibility pass (axe)
5. Search Console + sitemap submission
6. Launch checklist

---

## 15. Acceptance criteria (Phase 2 exit)

- [ ] `pnpm dev:mock` renders every template with no `.env` and no database
- [ ] `?scenario=empty|error|slow` produces the correct UI states
- [ ] `pnpm test` and `pnpm test:e2e` pass without `DATABASE_URL`
- [ ] 100 entity pages published, each with 300+ unique words
- [ ] 4 category hubs + 20 alternatives pages live
- [ ] Comparison table renders differences only, missing data as "—", same as-of date
- [ ] Entity and alternatives pages include a free-vs-paid block when a paid tier exists
- [ ] Leaderboard reflects the latest 12:00 UTC run
- [ ] Leaderboard shows 1d / 7d / 30d / 90d movement from snapshots
- [ ] Every published entity has one `metrics_daily` row per day with `score_version`, `rank`, `category_rank`, `catalog_size`
- [ ] Entity page shows rank history + "Why did this change?" and the attribution sums to the rank delta
- [ ] Past snapshots are append-only (test asserts no UPDATE of prior rows)
- [ ] History starts at launch date — no fabricated backfill
- [ ] A `score_version` change breaks the chart line and emits a `methodology_change` event
- [ ] Cron ran 7 consecutive days, zero unhandled failures
- [ ] 50+ pages indexed in Search Console
- [ ] Lighthouse mobile ≥ 95 on home, entity, hub, leaderboard
- [ ] LCP < 2.0 s, CLS < 0.05, INP < 200 ms
- [ ] Every metric has `source` + `as_of`
- [ ] `/go/` logs clicks and 302s correctly
- [ ] Raw HTML contains primary content (curl check)
- [ ] Zero duplicate titles/descriptions
- [ ] 404 returns 404, not a soft page
- [ ] DB restore tested from backup
- [ ] Security checklist in `13-security-threat-model.md` §18 passes

---

## 16. Open questions

| # | Question | Default if unanswered |
|---|---|---|
| 1 | Exact "Lightning 30B" model tag? | Use Qwen3-Coder 30B |
| 2 | Which 4 categories at launch? | Developer, Video, Image, Agents |
| 3 | Include a 5th hub (Writing)? | No, Phase 5 |
| 4 | Real ratings in Phase 2? | No, omit `aggregateRating` |
| 5 | Pricing snapshot source? | Manual, monthly |
| 6 | Domain final? | freerank.dev |
| 7 | Admin auth: password vs magic link? | Password |
| 8 | Deploy target for validation? | Vercel Hobby |

---

## 17. First command

```bash
cd /Users/Mohan/index
pnpm create next-app@latest freemodelindex --ts --tailwind --app --eslint --no-src-dir
```

Then follow Session 1 in §14. Do not start Session 2 until Session 1's "Done when" is true.

---

## 18. Future — Pro layer (Phase 6, do not build yet)

**Status:** final goal, not in Phases 0–4. **Gate:** 10k sessions/mo, 1,000 newsletter subs, 20+ explicit "I'd pay" responses.

**Model:** free public directory + paid workflow layer. Like HeroUI: components free, Pro sells tooling. The core facts and rankings are never paywalled.

### 18.1 Scope

| Free (no login) | Pro (Google OAuth + payment) |
|---|---|
| All pages, rankings, facts | Advanced filters (multi-select, ranges, boolean) |
| Daily 12:00 UTC snapshot | Hourly metrics refresh where sources publish |
| Basic filters | Region-wise usage / demand |
| Search, calculator, compare | Saved views, watchlists, alerts |
| Newsletter | Full history + CSV export |
| Ads | Ad-free |
| — | API key with quota |

If a Pro feature becomes necessary to understand a model, it moves to free.

### 18.2 Schema sketch

```ts
users         (id, email, google_sub, created_at, deleted_at)
subscriptions (user_id, provider, customer_id, plan, status, period_end)
entitlements  (user_id, feature, limit, source)
saved_views   (user_id, name, query jsonb)
watchlists    (user_id, entity_id, created_at)
alerts        (user_id, type, entity_id, channel, last_sent_at)
```

- One `entitlements` row per feature; access is never read from a client flag.
- `subscriptions.status` changes only via verified webhook.
- `deleted_at` supports GDPR/DPDP deletion.

### 18.3 Routes

```
/pro                dashboard        (noindex)
/pro/filters        advanced filters
/pro/regions        region-wise usage
/pro/watchlist      saved entities + alerts
/api/pro/*          gated JSON
```

`/pro/*` is `noindex` + `robots` disallow. It must not compete with public pages.

**Region data:** `clicks.country` (geo header, no IP stored) + Umami. Hide countries with fewer than 50 clicks/month — small samples mislead.

### 18.4 Auth & payments

- Auth.js + Google OAuth; no passwords.
- Session cookie `HttpOnly; Secure; SameSite=Lax`.
- Payments: Paddle or Lemon Squeezy as merchant of record (global VAT/GST); Razorpay for India domestic. Decide at Phase 6.
- Webhook: verify signature, idempotency key, 5-minute replay window; update `subscriptions` → `entitlements`.
- `requirePro()` is the only entitlement check; server-side.

### 18.5 Hourly refresh caveat

The **official rank snapshot stays daily at 12:00 UTC**. Pro gets fresher *metrics* (tokens/downloads), not a different ranking. This protects the fixed-snapshot identity and avoids promising data the sources don't publish.

- Separate `ingest-fast.yml`, hourly, metrics only, no re-rank.
- Only tracked entities; skip unchanged sources via ETag/Last-Modified.
- 720 runs/mo × ~2 min ≈ 1,440 Actions minutes — fits, but make the repo public if it grows.
- If cost > revenue, degrade to 6-hourly. Never run Pro infra at a loss.

### 18.6 SEO guardrail

- Googlebot and logged-out users see identical public pages. No cloaking, no auth wall on indexable content.
- Pro pages are tools, not content; `noindex` is correct.

### 18.7 Build estimate

40–60 h: auth 8, payments/webhooks 12, entitlements 6, three features 15–25, tests/QA 8. Do not start before the gate.
