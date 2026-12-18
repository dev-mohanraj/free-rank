# FreeRank — The State of Free AI

**Author** Mohanraj Venkatachalam · **Domain** freerank.dev · **Phase 0** Mock-first refactor in progress

Start with [the roadmap](docs/20-refactor-roadmap.md), [AGENTS.md](AGENTS.md) and [the page contracts](docs/19-category-first-redesign.md). The roadmap supersedes older naming, launch and revenue proposals.

## Local development

Use Node 22.24.0 and pnpm. Run `pnpm dev:mock` and open [localhost:3000](http://localhost:3000/). No credentials or database are needed. Search for Cursor, browse Video and compare two options. Try `?scenario=empty`, `?scenario=slow` and `?scenario=error` on the homepage.

Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm test:e2e` and `pnpm build:mock`. Set PLAYWRIGHT_CHANNEL to chrome to use installed Chrome when Playwright Chromium is unavailable.

## Neon PostgreSQL

Follow the [Neon setup guide](docs/21-neon.md) for connection settings, migrations, the optional fixture seed and database tests. Use `pnpm db:check` to verify the runtime connection. The default remains mock mode.

## Phase 1 and 2 development previews

Open [the catalog report](http://localhost:3000/state) and [Free Score methodology](http://localhost:3000/methodology). Both use the local application. The report counts demo entries. The score preview runs separately with `pnpm score <observations.json>`. See the [input format and release limits](docs/20-refactor-roadmap.md#phase-1-and-2-development-checkpoint).

Run `pnpm ingest` to fetch public provider feeds and create a [local preview](docs/20-refactor-roadmap.md#read-only-ingestion). The preview never publishes entries, writes to Neon or changes the running application.

Run `pnpm catalog:review` for the [daily catalog review](docs/22-catalog-review.md). This preview checks exact upstream identities, license identifiers and current pricing without database access.

## Documentation

| # | Document | What it answers |
|---|---|---|
| 01 | [Product Overview](./docs/01-product-overview.md) | What we're building, for whom, why it wins |
| 02 | [Operating Model](./docs/02-operating-model.md) | Management, Product, Engineering, Testing, SEO, AEO, Marketing, Sales, Revenue, Ads, Affiliate |
| 03 | [Cost Model](./docs/03-cost-model.md) | Cash and time cost, phase by phase |
| 04 | [Guardrails](./docs/04-guardrails.md) | Rules that prevent rewrites and regressions |
| 05 | [AI Workforce](./docs/05-ai-workforce.md) | Skills, agents, review bots, impacts, governance |
| 06 | [Global Reach](./docs/06-global-reach.md) | Countries, localization, compliance, low-bandwidth |
| 07 | [Domains & Infrastructure](./docs/07-domains-infrastructure.md) | Domain, hosting, DB, email, monitoring, security, runbook |
| 08 | [Local Model Selection](./docs/08-local-model-selection.md) | Which local model for which task, hardware tiers, context packaging |
| 09 | [Build Spec](./docs/09-build-spec.md) | Schema, Free Score formula, ingestion, routes, CI, session plan |
| 10 | [Mock-First Dev (MSW)](./docs/10-msw-mock-first.md) | Run the full UI with no backend: repository switch, MSW, fixtures, scenarios |
| 11 | [State & Data Fetching](./docs/11-state-and-data-fetching.md) | Why no React Query yet; state taxonomy; when to add |
| 12 | [Competitive Gap](./docs/12-competitive-gap.md) | Best of JS / saasisdead teardown, feature matrix, the gaps we exploit |
| 13 | [Security Threat Model](./docs/13-security-threat-model.md) | Attack surface, abuse vectors, vulnerabilities, mitigations, launch checklist |
| 14 | [Naming & Brand](./docs/14-naming-and-brand.md) | FreeIndex family, org names, subdomains vs subfolders, domain budget |
| 15 | [Design System](./docs/15-design-system.md) | HeroUI free + Tailwind v4: tokens, components, WCAG 2.2 AA, compliance, global readiness |
| 16 | [Skills & Agents](./docs/16-skills-and-agents.md) | Reusable `.opencode/skills` and `.opencode/agents`: design, translation, ingestion, MSW, SEO, security, testing, feature |
| 17 | [Product Experience](./docs/17-product-experience-plan.md) | Discovery, comparison and savings journeys |
| 18 | [Completion Plan](./docs/18-phase-0-2-completion-plan.md) | Historical audit and milestone gates |
| 19 | [Category-first redesign](./docs/19-category-first-redesign.md) | Current Phase 0 priority: navigation, taxonomy, page layouts and acceptance checks |
| 20 | [Refactor roadmap](./docs/20-refactor-roadmap.md) | Active milestones, release evidence and production handoff |
| 21 | [Neon PostgreSQL](./docs/21-neon.md) | Branch configuration, migrations and integration checks |

## Reference templates

| File | Purpose |
|---|---|
| [`templates/AGENTS.md`](./templates/AGENTS.md) | Agent instructions: commands, architecture, conventions, guardrails, DoD |
| [`templates/DESIGN.md`](./templates/DESIGN.md) | Design tokens, typography, components, Tailwind v4 / HeroUI free rules |

These are living files — once copied into the project, edit them there and keep this folder as the archive.

## Project agents

[Designer, catalog, comparison and read-only reviewer](docs/16-skills-and-agents.md) briefs live in `.opencode/agents/`. The lead owns integration and release checks.

## Product

FreeRank helps people compare free AI options and estimate which subscriptions they could replace. Phase 0 uses fixtures. Verified Free Scores and the daily 12:00 UTC refresh are planned for Phase 2. Phase 3 introduces optional affiliate upgrades. Ranking positions are never for sale.

## Phase map

| Phase | Weeks | Goal | Gate |
|---|---|---|---|
| 0 Foundations | 0 | Guardrails | Lighthouse 95+, CI green |
| 1 Validation | 1–2 | Prove demand | 500 calculator uses / 100 signups |
| 2 MVP engine | 3–6 | Automated data + 100 pages | 50 indexed, 7-day cron |
| 3 Monetization | 7–8 | First revenue | 1 affiliate click, 100 subs |
| 4 Growth & AEO | 9–12 | Distribution | 10k visits, 5 AI citations |
| 5 Scale | 13–24 | Second hub | 50k visits, $500/mo |
| 6 Network | 24+ | Multi-site | Hub #1 profitable |

## Non-negotiables

1. The free recommendation is never behind a paid link.
2. Ranking positions are never for sale.
3. Every metric has a source and an `asOf` date.
4. Performance budget is enforced in CI, not by intention.
5. Slugs are immutable; changes go through 301s.

---

© 2026 Mohanraj Venkatachalam. All rights reserved.
