# 04 — Guardrails

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09

Rules that keep the codebase additive, the site fast, the data trustworthy, and the brand safe. Every guardrail has an **enforcement mechanism** — if it's only a good intention, it isn't a guardrail.

---

## 1. The twelve guardrails

| # | Rule | Enforcement |
|---|---|---|
| 1 | Vertical slices, not layers | Folder structure + import lint |
| 2 | Schema is the contract | Zod + generated types + CI |
| 3 | All queries through the data layer | Lint rule, code review |
| 4 | Cache tags are named, never inline | Constant module + review |
| 5 | Performance budget in CI | Lighthouse CI + bundle check |
| 6 | Server-first; `"use client"` only in leaves | ESLint rule |
| 7 | URLs are immutable | Redirect table + 301 policy |
| 8 | Every feature ships with a template | `gen:feature` + DoD checklist |
| 9 | Features ship dark behind flags | Flag table + review |
| 10 | Decisions are written down | ADR required for stack changes |
| 11 | Env and dependencies are pinned/validated | Zod env + lockfile + Renovate |
| 12 | No monetization inside content logic | `/go/` contract + lint |

---

## 2. Architecture guardrails

### 2.1 Folder contract

```
src/
├── app/                  # routing + composition ONLY
│   ├── (marketing)/
│   ├── (directory)/
│   └── api/
├── features/             # vertical slices
│   ├── models/
│   │   ├── schema.ts
│   │   ├── queries.ts
│   │   ├── service.ts
│   │   └── components/
│   ├── leaderboard/
│   ├── calculator/
│   ├── traffic/
│   ├── offers/
│   └── sponsors/
├── components/
│   ├── ui/               # HeroUI wrappers — the ONLY place HeroUI is imported
│   └── layout/
├── lib/                  # seo, analytics, flags, format, env
└── db/                   # drizzle schema, migrations, client
```

### 2.2 Dependency direction (one-way)

```
app → features → components/ui → lib
                 features → db → lib
```

**Forbidden:**
- `features/a` importing from `features/b` (share via `lib` or a new feature).
- `components/ui` importing from `features/*`.
- `db` importing from `features/*` or `app/*`.
- `app/**/page.tsx` containing business logic.

Enforced with `eslint-plugin-boundaries` or `import/no-restricted-paths`.

### 2.3 Page file budget

`app/**/page.tsx` ≤ **50 lines**. It composes; it does not compute. If it grows, extract a feature component.

---

## 3. Data guardrails

### 3.1 Schema as contract

- One Zod schema per entity in `features/<entity>/schema.ts`.
- TypeScript types derived (`z.infer`), never hand-written duplicates.
- Forms validate with the same schema.
- API responses parsed with the same schema at the boundary.
- Adding a field = schema + migration + one UI slot. **No refactor.**

### 3.2 Migration rules

| Rule | Why |
|---|---|
| Forward-only | No down migrations in prod |
| Additive first | Add column → backfill → switch reads → drop later |
| Never rename in one step | Rename = add + dual-write + switch + drop |
| Every migration reviewed | Data loss is permanent |
| Migrations run before deploy | App expects new shape |

### 3.3 Data integrity

- Every metric row stores `source`, `source_url`, `as_of`, `ingested_at`.
- No metric renders without a source. Missing source = hide the field, not guess.
- Ingestion validates with Zod and **rejects the whole batch** on schema mismatch (never partial writes).
- Sanity ranges enforced (score 0–100, counts ≥ 0, rank ≥ 1).
- Derived values (Free Score) are recomputable from stored inputs + `score_version`.

### 3.4 No fabrication

- Never invent a rating, review count, or traffic number.
- `AggregateRating` JSON-LD only with real first-party ratings.
- "Estimated" must be labeled as estimated, with method.
- Stale data shows a visible "last verified" date.

---

## 4. Performance guardrails

### 4.1 Budgets (CI-enforced)

| Metric | Budget | Tool |
|---|---|---|
| Route JS (gzip) | ≤ 150 KB | `next build` analyzer |
| First load JS shared | ≤ 100 KB | Next build output |
| LCP (mobile, throttled) | ≤ 2.0 s | Lighthouse CI |
| CLS | ≤ 0.05 | Lighthouse CI |
| INP (lab proxy TBT) | ≤ 200 ms | Lighthouse CI |
| Lighthouse Performance | ≥ 95 | Lighthouse CI |
| Total page weight (entity) | ≤ 500 KB | Bundle check |
| Image weight above fold | ≤ 120 KB | Review |

### 4.2 Rendering rules

- Public pages: Server Components + SSG/ISR. No `cookies()`/`headers()` in public pages.
- `"use client"` only in leaf widgets (search input, vote button, theme toggle, mobile menu).
- ESLint: warn on `"use client"` in `app/**/page.tsx`; error on `"use client"` in `app/**/layout.tsx` unless provider.
- No client-side data fetching for primary content.
- Charts/modals dynamically imported.
- Tables > 100 rows virtualized.

### 4.3 Asset rules

- `next/font` with subsetting; no external font CSS.
- `next/image` everywhere; AVIF/WebP; explicit `sizes`.
- `priority` only on the single LCP image.
- No hero video, no carousel libraries, no icon packs > 10 KB.
- Third-party scripts: max 1 analytics, loaded `afterInteractive` or `lazyOnload`.

### 4.4 Dependency rules

- New dependency > 30 KB (gzip) requires an entry in `DEPENDENCIES.md` with justification.
- No dependency for something < 50 lines of code.
- Pin exact versions; upgrades are separate PRs.
- `pnpm audit` in CI; high/critical blocks merge.

---

## 5. SEO guardrails

| Rule | Enforcement |
|---|---|
| Every indexable page is server-rendered | `curl` check in CI for key templates |
| Unique title + description | Script fails build on duplicates/missing |
| Canonical on every page | Template default + test |
| Filter/sort URLs canonicalize to base | Query param allowlist |
| Slugs immutable | `redirects` table + 301 |
| Real 404 via `notFound()` | E2E test |
| Sitemap includes only published, indexable pages | Generated from DB with `status = published` |
| No primary content in tabs/modals | Review checklist + curl check |
| One H1 per page | Lint/test |
| Internal links ≥ 3 per entity page | Content script |
| `lastModified` reflects data change | From `max(updated_at)` |
| `hreflang` only when translated | i18n config |

**The curl test:** for each template, fetch raw HTML and assert the primary answer text is present. If it's not in the HTML, Google may not see it.

---

## 6. Monetization guardrails

| Rule | Enforcement |
|---|---|
| Every outbound link goes through `/go/[offerId]` | Lint rule banning external `<a href>` in content components |
| `rel="sponsored nofollow noopener"` | Default in `OutboundLink` component |
| 302, not 301 | Route handler review |
| Disclosure above the fold + inline | `AffiliateDisclosure` required prop |
| Free recommendation never behind a paid link | Review checklist |
| Ranking never sold | Editorial policy + contract clause |
| Sponsored visibly labeled | Component variant + `nofollow` |
| Dead offer auto-paused | Daily link checker |
| No ads above fold on mobile | Layout review |
| No fake scarcity/reviews | Content review |
| **Core facts and rankings are never paywalled** | Pro gates tools, not truth; SEO pages stay public |
| **Pro is a tool layer, not a content layer** | `/pro/*` is `noindex`; free pages unchanged |
| **Paid tier never changes rank or ordering** | Entitlement code cannot touch scoring |

**Contract for content:** a page never knows whether a link is monetized. It passes an `offerId`; the redirect layer decides. That's why "we got a sponsor" is a database row, not a code change.

---

## 7. Compliance guardrails

| Area | Requirement | Implementation |
|---|---|---|
| Privacy | GDPR (EU), DPDP (India), LGPD (Brazil), CCPA (US) | Privacy policy, data map, minimal collection, deletion path |
| Consent | Cookie-free analytics avoids banner | Umami/Cloudflare Analytics; no ad cookies until CMP |
| Affiliate disclosure | FTC / ASA / ASCI | Above-fold component, plain language |
| Email | Double opt-in, unsubscribe, sender identity | Resend + confirmation flow |
| Data retention | Clicks without PII; purge > 12 months | Cron job |
| Accessibility | WCAG 2.2 AA | axe in CI, keyboard nav, contrast tokens |
| Security | Headers, secrets, rate limits | CSP, HSTS, env vault, `/go/` rate limit |
| Terms | No warranty, limitation of liability, IP | Legal pages reviewed at first revenue |

---

## 8. Change management

### 8.1 ADRs (Architecture Decision Records)

`docs/adr/NNNN-title.md` — one page:

```
Context → Decision → Alternatives → Consequences → Date
```

Required for: framework, UI library, database, hosting, auth, payment, any dependency > 30 KB, any URL pattern change.

### 8.2 Feature template

`pnpm gen:feature <name>` creates:

```
features/<name>/
├── schema.ts        # Zod
├── queries.ts       # cached reads + tags
├── service.ts       # writes/business logic
├── components/
└── __tests__/
```

Plus a page stub, an analytics event stub, and a test file. **The right path is the easy path.**

### 8.3 Feature flags

- Table `flags(name, enabled, rollout)` or Vercel Edge Config.
- New features ship `enabled = false`.
- Rollout: internal → 10% → 100%.
- Flags removed within 30 days of full rollout (no flag debt).

### 8.4 Dependency policy

- Renovate weekly, grouped by type.
- Major upgrades: separate PR, changelog read, visual regression.
- No `latest` tags. Lockfile committed.
- Remove unused dependencies monthly.

### 8.5 Environment contract

- All env vars validated by Zod at boot; app refuses to start if invalid.
- `.env.example` is the source of truth; CI checks parity.
- Secrets never in code, logs, or client bundles.
- Separate keys per environment.

---

## 9. CI gate (exact checks)

Every PR must pass:

1. `pnpm typecheck`
2. `pnpm lint` (includes boundaries + client-component rule)
3. `pnpm test` (unit + contract)
4. `pnpm test:e2e` (critical paths, preview deploy)
5. `pnpm build` + bundle budget check
6. Lighthouse CI on 3 templates (home, entity, hub)
7. `pnpm audit --audit-level=high`
8. Metadata/duplicate-title script
9. Raw-HTML content check on templates
10. Link checker (internal + outbound allowlist)

Merge is blocked on any failure. No "fix later" merges for 4, 5, 6, or 8.

---

## 10. Code review checklist

- [ ] Does this add a feature folder, or edit many files? (Prefer the former.)
- [ ] Is any business logic in `app/`?
- [ ] Does every query carry a cache tag?
- [ ] Is `"use client"` at a leaf?
- [ ] Are loading/empty/error states present?
- [ ] Is metadata unique and complete?
- [ ] Is primary content in raw HTML?
- [ ] Are outbound links via `/go/`?
- [ ] Is there a test for the new logic?
- [ ] Is the ADR updated (if architectural)?

---

## 11. The "never do" list

1. Never break a ranked URL without a 301.
2. Never put primary content behind JS, tabs, or modals.
3. Never fabricate a metric, rating, or date.
4. Never sell a ranking position.
5. Never hide an affiliate relationship.
6. Never add a dependency without measuring its weight.
7. Never let `app/` grow business logic.
8. Never run a destructive migration without a backup.
9. Never deploy on Friday without a rollback plan.
10. Never skip a phase gate because of excitement.

---

## 12. Enforcement matrix

| Guardrail | Tool | Failure mode if absent |
|---|---|---|
| Boundaries | ESLint | Spaghetti, rewrite |
| Schema contract | Zod + CI | Runtime crashes, bad data |
| Cache tags | Constants + review | Stale pages |
| Performance | Lighthouse CI | Slow site, lost rankings |
| Server-first | ESLint + curl test | Poor indexing |
| URL immutability | Redirect table | Lost authority |
| Feature template | Scaffold script | Inconsistent features |
| Flags | Flag table | Risky deploys |
| ADRs | Review requirement | Repeated debates |
| Env validation | Zod at boot | Silent misconfig |
| `/go/` contract | Lint rule | Monetization refactor |
| Disclosure | Component default | Legal risk |
