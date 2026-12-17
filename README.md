# FreeRank — Documentation Set

**Author:** Mohanraj Venkatachalam
**Working name:** FreeRank.com · **Network:** FreeIndex · **Org:** FreeIndex Media (see doc 14)
**Status:** Planning · **Version:** 1.0 · **Last updated:** 2026-12-09

This folder is the single source of truth for the product. Read in order.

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

## Templates (copy into the repo at Phase 0)

| File | Purpose |
|---|---|
| [`templates/AGENTS.md`](./templates/AGENTS.md) | Agent instructions: commands, architecture, conventions, guardrails, DoD |
| [`templates/DESIGN.md`](./templates/DESIGN.md) | Design tokens, typography, components, Tailwind v4 / HeroUI free rules |

These are living files — once copied into the project, edit them there and keep this folder as the archive.

## Skills & agents (installed in `.opencode/`)

| Path | Contents |
|---|---|
| `.opencode/skills/` | 8 on-demand skills: `design`, `translation`, `data-ingestion`, `msw-mock`, `seo`, `security`, `testing`, `feature` |
| `.opencode/agents/` | 4 subagents: `designer`, `translator`, `data-engineer`, `reviewer` (read-only) |

Source files live in `skills/` and `agents/`; `sync-docs.sh` installs them. See [`docs/16-skills-and-agents.md`](./docs/16-skills-and-agents.md) for the catalog and quality bar.

## One-paragraph summary

FreeRank helps people replace paid AI subscriptions with free models and tools. Every entry is scored with a public **Free Score**, checked for what the **free tier actually gives you** (watermarks, credits, limits, commercial rights), and re-ranked **daily at 12:00 UTC**. The product is SEO- and AEO-native: it publishes citable facts that search engines and AI assistants quote. Revenue comes from affiliate, sponsorship, and ads — never from selling ranking positions.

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
