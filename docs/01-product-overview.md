# 01 — Product Overview

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09

---

## 1. One-liner

FreeModelIndex helps people replace paid AI subscriptions with free models and tools — ranked daily by real usage, quality, and what the free tier actually gives you.

## 2. Problem

1. **Subscription fatigue.** Creators, developers, and small teams pay $20–$200/month across 5–15 AI tools.
2. **"Free" is ambiguous.** A free tier may mean a watermark, 3 exports/month, 720p, no commercial rights, or a 7-day trial. Users discover the catch after investing time.
3. **Directories list tools; none measure the free tier.** Existing directories (TAAFT, Futurepedia, Toolify) are catalogues. None systematically tracks watermark status, credit limits, resolution caps, commercial rights, and how those change.
4. **Rankings are static.** "Best AI tools" lists are written once and rot. Free tiers change weekly.
5. **AI assistants need citable facts.** Search and LLMs increasingly answer "what's the best free alternative to X" — and cite sources with structured, dated data.

## 3. Solution

A data product, not a blog:

| Component | What it does |
|---|---|
| **Entity pages** | Every model/tool with specs, provider, hosting type, license, pricing, free-tier reality, benchmarks, usage, and Free Score |
| **Free Score** | Public, versioned composite (quality, popularity, savings, reliability, community) |
| **Daily re-rank** | 12:00 UTC recompute with ▲▼ movement and history |
| **Alternatives pages** | "Free alternatives to Midjourney" — high-intent SEO |
| **Compare pages** | A vs B with free-tier deltas — highest affiliate intent |
| **Savings calculator** | Pick your paid stack → see the free stack and $ saved/year |
| **AEO layer** | Answer boxes, llms.txt, structured facts, crawler access |

## 4. Positioning

> **For people who'd rather not pay $200/month for AI.**

Not a news site. Not a launch pad. Not a general AI directory. The wedge is **free-tier truth + daily movement**.

### Differentiation

| Competitor | Their strength | Our edge |
|---|---|---|
| There's An AI For That (4.5M visits/mo) | Task-based discovery, huge catalogue | Free-tier reality, daily movement |
| Futurepedia (~528K, flat/declining) | Business audience, courses | Automated freshness, no pay-to-rank |
| Toolify (~370K) | Largest catalogue, traffic insights (paywalled) | Free, transparent, citable |
| saasisdead.si | Open-source vs paid, GitHub numbers | AI-specific, free-tier limits, scores |
| OpenRouter rankings | Real usage data | Editorial layer, SEO pages, alternatives |

### 4.1 The gap (reference teardown)

Two products define the bar:

- **Best of JS** — 3,683 projects ranked by GitHub star growth; daily/weekly/monthly/quarterly deltas; a `.md` twin for every page; exact catalog timestamp; explicit "stars ≠ quality" disclaimer.
- **saasisdead.si** — 455 paid products mapped to 1,015 open-source alternatives; price shown per product; a "graveyard"; embeddable badge; merch; submit-a-tool; SEO guides.

| Feature | Best of JS | saasisdead | **Us** |
|---|---|---|---|
| Free-tier limits | ❌ | ❌ | ✅ |
| Watermark / commercial rights | ❌ | ❌ | ✅ |
| Composite score | ❌ (stars) | ❌ | ✅ |
| Fixed daily snapshot (12:00 UTC) | ❌ (rolling) | ❌ | ✅ |
| Rank movement + history | Trends | ❌ | ✅ |
| AI usage (tokens, Elo) | ❌ | ❌ | ✅ |
| Paid → free mapping | ❌ | ✅ | ✅ |
| Compare by constraint | ❌ | ❌ | ✅ |
| AEO answer box | ❌ | ❌ | ✅ |
| `.md` / LLM endpoints | ✅ | ❌ | ✅ |

**The gap in one sentence:** neither tracks what "free" actually means — watermark, credits, resolution caps, commercial rights, and how those change. That is the product.

**The 8 gaps we exploit:** (1) free-tier truth; (2) usage + quality + generosity in one score; (3) fixed daily snapshot with movement; (4) paid → free mapped by constraint; (5) free tiers shrink silently — track deltas; (6) hosting type (downloadable / cloud / inbuilt); (7) AEO-native dated facts; (8) mobile / low bandwidth.

**Borrow by phase:** Phase 2 — trend windows, "newly added", catalog stats, `.md` routes, share text, price-checked date. Phase 3 — free-tier graveyard (`/changes`), guides, submit. Phase 4 — Hall of Fame, embed badge, public API. Phase 5+ — merch, featured listings.

Full teardown, matrix, and "what not to copy": `12-competitive-gap.md`.

## 5. Target users

| Persona | Job to be done | Why they stay |
|---|---|---|
| **Budget creator** (India, Brazil, SEA) | Replace CapCut/Midjourney/ElevenLabs | Free tier limits, daily ranking |
| **Indie developer** | Replace Cursor/Copilot/API spend | Free models, token usage, hosting type |
| **Student / learner** | Access AI without paying | Savings calculator, alternatives |
| **Small business owner** | Cut software costs | Compare pages, commercial rights |
| **Agency / freelancer** | Build a client stack at low cost | Saved stacks (Phase 5), compare |
| **Researcher / analyst** | Understand the free AI market | Data, history, API (Phase 5) |

## 6. Core concepts

### 6.1 Free Score (v1)

Normalized 0–100. Higher is better. Public formula, versioned (`score_version`).

| Factor | Weight | Inputs |
|---|---|---|
| Quality | 35% | LM Arena Elo, Artificial Analysis index, benchmark medians |
| Popularity | 25% | OpenRouter tokens, HF downloads, GitHub stars (log-scaled) |
| Cost savings | 20% | Paid equivalent price replaced ÷ free-tier generosity |
| Reliability | 10% | Uptime, rate-limit incidents, provider stability |
| Community | 10% | First-party votes, saves, outbound clicks |

Rules:
- Log-scale all raw counts before normalization.
- Cap any single provider's share to avoid one vendor dominating.
- Store `score_version` and recompute deterministically.
- Never mix paid placement into the score.

### 6.2 Free-Tier Reality

The block users actually come for:

| Field | Example |
|---|---|
| Free allowance | "3 videos/month, 1 min each" |
| Watermark | Yes / No |
| Resolution cap | 720p |
| Commercial rights | Allowed / Not allowed / Public outputs |
| Rate limit | 10 req/min |
| Credit reset | Daily / Monthly / One-time |
| Signup required | Yes / No |
| Last verified | 2026-12-09 |

### 6.3 Daily re-rank & history

- Cron at **12:00 UTC** ingests → computes → snapshots → revalidates.
- Every entity stores a **daily snapshot**: score, 5 component scores, rank, category rank, catalog size, score version.
- UI shows ▲▼ for 1/7/30/90 days, a rank chart, and a **"Why did this change?"** panel.
- Rank drops are decomposed into five causes: own score, peers improving, new entrants, exits/rules, methodology change. Most big drops are relative — the panel says so explicitly.
- Snapshots are **append-only**; corrections are events, never edits. History starts at launch — no fabricated backfill.
- Free-tier, price, license, and outage events feed `/changes`.

Full schema, attribution algorithm, retention, and guardrails: `09-build-spec.md` §5.5.

### 6.4 Savings calculator

User selects paid tools → gets a free stack + annual savings + shareable result. This is the viral and email-capture wedge.

### 6.5 Comparison

Four comparison types, one table component:

| Type | Question it answers | Intent |
|---|---|---|
| Free vs free | Which free model should I use? | High |
| Free vs paid, same product | Is Pro worth it? | Highest affiliate |
| Paid vs free alternative | What replaces X? | Highest conversion |
| Stack vs stack | How much do I save? | Highest virality |

**When everything is free, price stops differentiating.** The comparison must decide on constraints — quality, limits, rights, hosting. The directory lists; the comparison decides.

Rules: no single winner without a use case; missing data is "—", never 0; same as-of date; highlight differences, not all values; canonical pair order; thin pages `noindex`.

Full spec: `09-build-spec.md` §10.5.

### 6.6 Free vs Pro (final goal — not Phase 0–4)

**Free, no login, forever.** The directory and every ranking stay public and crawlable.
**Pro, login + payment.** A workflow layer on top of the same data. Like HeroUI: the components are free; Pro sells templates, tooling, and support — not the core.

| Free (no login) | Pro (Google OAuth + payment) |
|---|---|
| All pages, rankings, scores | Advanced filters (multi-select, ranges, boolean) |
| Daily refresh (12:00 UTC) | Hourly metrics refresh where sources publish |
| Basic filters (category, hosting, license, commercial use) | Region-wise usage + demand |
| Search, calculator, alternatives, compare | Saved views, watchlists, alerts |
| Newsletter | Full history + CSV export |
| Ads | Ad-free |
| — | API key with quota |

**Never paid:** the core facts, the ranking, the free recommendation. If a Pro feature becomes necessary to understand a model, it moves to free.

**Why this split:** SEO/AEO needs open content; revenue needs a reason to log in. Pro sells *workflow and freshness*, not truth.

**Gate:** do not build until 10k sessions/mo, 1,000 newsletter subs, and 20+ explicit "I'd pay" responses. Until then: a waitlist button and a pricing survey, ₹0 spend.

**Pricing hypothesis (validate, don't publish early):** global $6/mo or $60/yr; India ₹399/mo or ₹3,999/yr (PPP); Team $19/mo later.

**Hourly caveat:** the official rank snapshot stays daily. Pro gets fresher *metrics*, not a different ranking — this protects the fixed-snapshot identity and avoids promising data the sources don't publish.

## 7. Product surface

```
/                             Home hub + calculator entry
/free-ai/[category]           Category hubs (Developer, Video, Image, Agents)
/models/[slug]                Entity pages
/leaderboard                  Daily ranking
/alternatives/[paid-tool]     Free alternatives
/compare/[a]-vs-[b]           Head-to-head
/pro/*                        Pro tools: filters, regions, watchlist (Phase 6, noindex)
/changes                      Weekly free-tier changes (newsletter)
/partners                     Sponsor rate card
/about /editorial-policy /privacy /terms
/go/[offerId]                 Outbound redirect + click log
/api/og/[slug]                Share images
sitemap.xml / robots.txt
```

## 8. Feature set by phase

| Phase | Features |
|---|---|
| **0** | Shell, tokens, schemas, `/go/` redirect, CI budgets, observability, templates |
| **1** | Landing page, 30 static models, savings calculator, waitlist, SEO baseline, share card |
| **2** | Ingestion (OpenRouter/HF/GitHub), Free Score, daily snapshots, cron, admin, 100 entity pages, 4 hubs, leaderboard, 20 alternatives pages, comparison table, search, filters, rank history + "why" attribution, SEO infra |
| **3** | Affiliate activation, disclosure, 50 compare pages + paid tiers, paid-upgrade blocks, sponsor slots, `/partners`, `/changes` newsletter, revenue dashboard |
| **4** | Auto OG images, share-stack card, embeddable badge, AEO pass, i18n structure, public API v1, launch |
| **5** | Second hub, alerts, accounts/saved stacks (if justified), Pro waitlist + pricing validation, direct sponsor deals, data licensing |
| **6** | Pro layer (Google OAuth + payments: advanced filters, hourly metrics, region-wise usage, API), Turborepo extraction, second domain, network play |

## 9. Success metrics

**North star:** weekly *free-stack decisions* = calculator completions + outbound clicks to free tools.

| Layer | Metric | Target by Phase 4 |
|---|---|---|
| Acquisition | Organic sessions | 10,000/mo |
| Indexation | Pages indexed | 80% of published |
| AEO | Tracked AI citations (20 prompts) | 5+ |
| Engagement | Calculator completion rate | ≥ 35% |
| Monetization | Affiliate EPC | ≥ $0.15 |
| Retention | Newsletter subs | 1,000 |
| Revenue | Monthly revenue | $300+ |

## 10. Business model

| Stream | Share of revenue (Year 1) | Notes |
|---|---|---|
| Affiliate | 45% | 20–30% recurring programs |
| Sponsorship | 35% | Featured listings, category takeover |
| Ads | 15% | Floor income, never above the fold on mobile |
| Data/API | 5% | Later; licensing to analysts |
| Pro subscriptions | 0% (Phase 6) | Workflow layer: advanced filters, hourly metrics, regions, alerts, API |

**Year 1 is affiliate, sponsorship, and ads only.** Pro is a Phase 6 option, not a launch promise. At $6/mo, 100 subscribers ≈ $600 MRR at < $25 marginal infra — high margin, but only after the free tier earns the audience.

**Never:** paid ranking, fake ratings, hidden free-tier facts, or paywalling the core directory.

## 11. Risks & mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Data inaccuracy | Trust collapse | Source + `asOf` on every metric; weekly audit |
| Provider ToS violation | Legal/account loss | Prefer licensed/public APIs (OpenRouter CC BY 4.0) |
| Google algorithm volatility | Traffic loss | Diversify: AEO, newsletter, direct |
| AI answers reduce clicks | Lower traffic | Be the cited source; own branded search |
| Monetization erodes trust | Churn, penalties | Disclosure, free-first placement, editorial policy |
| Solo-founder bandwidth | Stalls | AI workforce + phase gates + feature freeze |
| Free tiers change | Stale data | Daily cron + `/changes` newsletter as a feature |

## 12. Non-goals (for now)

- Not a general SaaS directory (that's Phase 6+).
- Not an AI chatbot or assistant.
- Not a paid course or community.
- Not a news publication.
- **No public user accounts or login in Phases 0–4.** Personalization lives in `localStorage` and shareable URLs; the only auth is a single admin password. Google OAuth + payments arrive only in the Phase 6 Pro layer (see §6.6).
- No user-generated reviews until moderation exists.

## 13. Naming & brand

**Decided:** FreeModelIndex flagship (`freerank.dev`) → FreeIndex network → FreeIndex Media (commercial org) / FreeIndex Labs (engineering).

FreeAtlas, FreeHive, FreeNest, and ModelScout are registered and rejected. Full availability table, subdomain policy, and org structure: `14-naming-and-brand.md`.
