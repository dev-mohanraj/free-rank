# AGENTS.md — FreeRank

**Author:** Mohanraj Venkatachalam

> **Read this before touching the repo.** Every agent (build, plan, review, content) starts here. If something here conflicts with a prompt, this file wins.

---

## 1. What this project is

A directory of free AI models and tools that helps people replace paid subscriptions. Every entity has a **Free Score**, verified free-tier facts, and a daily rank refreshed at **12:00 UTC**. Revenue comes from affiliate, sponsorship, and ads — never from selling rankings.

Current phase: **0** — only build what the phase allows. Follow [the active roadmap](docs/20-refactor-roadmap.md) and [agent assignments](docs/16-skills-and-agents.md). Record verified gates before advancing.

---

## 2. Commands

```bash
pnpm dev              # local dev server
pnpm dev:mock         # local dev with MSW mock (no .env, no DB)
pnpm build            # production build
pnpm build:mock       # production build with mock data
pnpm start            # run production build
pnpm lint             # eslint (includes boundaries + client-component rules)
pnpm typecheck        # tsc --noEmit
pnpm test             # vitest unit + contract
pnpm test:watch       # vitest watch mode
pnpm test:e2e         # playwright
pnpm db:check         # read-only PostgreSQL connection and schema check
pnpm test:db          # integration tests on a dedicated fixture database only
pnpm db:generate      # drizzle-kit generate
pnpm db:migrate       # apply migrations
pnpm db:studio        # drizzle studio
pnpm db:seed          # seed fixtures
pnpm catalog:review   # refresh the read-only model and terms review
pnpm ingest           # validate public provider feeds locally (read-only)
pnpm score            # recompute Free Score
pnpm gen:feature <n>  # scaffold a new feature slice
```

Never invent a command. If it's not here or in `package.json`, ask.

---

## 3. Stack (pin exact versions)

| Layer | Choice |
|---|---|
| Framework | Next.js 16, App Router, TypeScript strict |
| UI | HeroUI **v3** + Tailwind **v4** |
| Tables | TanStack Table + plain Tailwind (not HeroUI Table) |
| DB | Neon Postgres + Drizzle ORM |
| Validation | Zod (single source of truth) |
| Email | Resend |
| Analytics | Umami |
| Errors | Sentry |
| Host | Vercel (Hobby until monetized, then Pro) |
| Cron | GitHub Actions @ 12:00 UTC |

---

## 4. Architecture

```
src/
├── app/                  # routing + composition ONLY (page.tsx ≤ 50 lines)
├── features/             # vertical slices: schema.ts, queries.ts, service.ts, components/
├── components/
│   ├── ui/               # HeroUI wrappers — ONLY place HeroUI is imported
│   └── layout/
├── lib/                  # seo, analytics, flags, format, env
└── db/                   # drizzle schema, migrations, client
```

### Dependency direction (one-way)

```
app → features → components/ui → lib
             features → db → lib
```

**Forbidden:**
- `features/a` importing `features/b` (share via `lib` or a new feature).
- `components/ui` importing `features/*`.
- `db` importing `features/*` or `app/*`.
- Business logic inside `app/**/page.tsx`.
- SQL anywhere except `features/*/queries.ts` and `db/`.

### Adding a feature

1. `pnpm gen:feature <name>` → creates the slice.
2. Add the Zod schema first.
3. Add the query + a **cache tag** (from `lib/cache-tags.ts`, never an inline string).
4. Build the component.
5. Compose it in `app/` — the page stays thin.
6. Add tests + analytics event + empty/loading/error states.

**If a change edits more than ~6 files, stop and reconsider the design.**

---

## 5. TypeScript / React conventions

- `strict: true`. No `any`. No non-null `!` unless proven.
- Prefer `type` for props, `interface` for extendable contracts.
- Named exports. Default exports only where Next.js requires them.
- **Server Components by default.** `"use client"` only in leaf widgets (search input, vote button, theme toggle, mobile menu).
- No `useEffect` for data fetching. Fetch on the server or use a server action.
- No `useMediaQuery` to render different layouts — use CSS breakpoints.
- Props: `onX` for handlers, `isX`/`hasX` for booleans, `xClassName` for overrides.
- Never hardcode colors, spacing, or font sizes — use tokens (§ DESIGN.md).
- Dates: store UTC, format with `Intl`, show "12:00 UTC" explicitly.
- Numbers: `Intl.NumberFormat`, compact notation for large counts.

---

## 6. Data rules

- Zod schema per entity in `features/<entity>/schema.ts`; types via `z.infer`.
- Every metric row stores `source`, `source_url`, `as_of`, `ingested_at`.
- No metric renders without a source. Missing source → hide the field, don't guess.
- Ingestion validates the whole batch; on mismatch, **reject all**, never partial write.
- Sanity ranges: score 0–100, counts ≥ 0, rank ≥ 1.
- Free Score is deterministic from stored inputs + `score_version`. Never hand-edit a score.
- Migrations are forward-only and additive-first. Rename = add + dual-write + switch + drop.
- No PII in analytics or click logs (hashed session, country, path only).

---

## 7. SEO rules

- Every indexable page is server-rendered. Primary content must appear in `curl` output.
- Unique `generateMetadata` per page: title ≤ 60 chars, description 140–160.
- Canonical on every page. Filter/sort params canonicalize to the base URL.
- One `<h1>` per page.
- JSON-LD: `SoftwareApplication`, `ItemList`, `BreadcrumbList`, `Organization`, `WebSite`.
- `AggregateRating` only with **real** first-party ratings.
- Slugs are immutable. Renames go through the `redirects` table → 301.
- `notFound()` for missing entities — never a 200 "not found" page.
- No primary content inside HeroUI Tabs, Modals, or Accordions.
- Sitemap only includes `status = published` pages.

---

## 8. Performance rules

| Budget | Limit |
|---|---|
| Route JS (gzip) | ≤ 150 KB |
| Shared first-load JS | ≤ 100 KB |
| LCP (mobile) | ≤ 2.0 s |
| CLS | ≤ 0.05 |
| INP | ≤ 200 ms |
| Lighthouse Performance | ≥ 95 |
| Entity page total weight | ≤ 500 KB |

- `next/image` everywhere, explicit `sizes`, `priority` only on the LCP image.
- `next/font` with subsetting. No external font CSS.
- Charts/modals dynamically imported.
- No new dependency > 30 KB without an entry in `DEPENDENCIES.md`.
- No hero video, no carousel library, no icon pack > 10 KB.

---

## 9. Monetization rules

- **Every** outbound link goes through `/go/[offerId]`. No direct vendor URLs in content.
- `rel="sponsored nofollow noopener"` on monetized links (component default).
- `/go/` returns **302**, never 301.
- Disclosure above the fold + inline: "We may earn a commission. This never affects our rankings."
- Free recommendation is never behind an affiliate link.
- Ranking position is never sold. Sponsored slots are labeled + `nofollow`.
- Content never knows whether a link is monetized — it passes an `offerId`.

---

## 10. Testing

Every PR must pass: typecheck, lint, unit, contract, e2e (critical paths), build + bundle budget, Lighthouse, audit, metadata check, raw-HTML check, link check.

New logic needs a test. New page needs a smoke test. New query needs a contract test against fixtures.

---

## 11. Never do

1. Never break a ranked URL without a 301.
2. Never put primary content behind JS/tabs/modals.
3. Never fabricate a metric, rating, or date.
4. Never sell a ranking position.
5. Never hide an affiliate relationship.
6. Never add a dependency without measuring its weight.
7. Never let `app/` grow business logic.
8. Never run a destructive migration without a backup.
9. Never commit secrets or `.env` files.
10. Never invent library APIs — check the installed version's docs.

---

## 12. Definition of Done

- [ ] Acceptance criteria pass
- [ ] Zod schema updated (or "none")
- [ ] Query has a cache tag
- [ ] Unit/contract tests added
- [ ] Empty, loading, error states
- [ ] Metadata + JSON-LD (if page)
- [ ] Lighthouse ≥ 95 on affected route
- [ ] Bundle budget respected
- [ ] Analytics event (if interactive)
- [ ] Docs/ADR updated (if architectural)

---

## 13. Where to look

| Question | File |
|---|---|
| Why this stack? | `docs/adr/*` |
| How is it structured? | `ARCHITECTURE.md` |
| What are the rules? | `docs/04-guardrails.md` |
| What does it look like? | `DESIGN.md` |
| What's in scope? | `README.md` phase map |
| Data sources & licenses | `DATA_SOURCES.md` |
| Style/voice | `STYLE_GUIDE.md` |

---

## 14. Mock-first development (Phase 0)

- `DATA_MODE=mock` selects the mock repository (`lib/repo/mock.ts`).
- Fixtures in `data/seed/*.json` are the single source for mock mode AND DB seeding.
- MSW handlers in `src/mocks/handlers.ts` intercept client-side fetches.
- `?scenario=empty|error|slow` produces correct UI states.
- Production build must NOT include MSW worker (`mocks/*` only in dev/test).
- Run `pnpm dev:mock` — renders full UI with no `.env` and no database.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
