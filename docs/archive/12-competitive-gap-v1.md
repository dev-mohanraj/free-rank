# 12 — Competitive Gap & Feature References

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09

Feature teardown of **Best of JS** and **saasisdead.si**, what to borrow, what to ignore, and the gaps neither fills. This is the document that answers: *why would anyone use us instead?*

---

## 1. Reference 1 — Best of JS (bestofjs.org)

### What it is

A curated catalog of JavaScript/web projects ranked by **GitHub star growth**. 3,683 projects, 1,492 marked active, updated daily.

### Features worth studying

| Feature | Detail |
|---|---|
| **Trend windows** | Daily, weekly, monthly, quarterly star deltas per project |
| **Daily trends** | Top 5 by stars gained today |
| **Newest projects** | Recently added, with a "new" signal |
| **Monthly ranking** | "Stars added" per month, archived by month (`/rankings/monthly/2026/11`) |
| **Popular tags** | Tag pages with counts (React 715, Vue 197, …) |
| **Catalog stats** | Project count, active count, exact last-updated timestamp |
| **Featured / Hall of Fame** | Editorial + all-time lists |
| **`.md` endpoints** | Every page has a markdown twin (`/projects/t3code.md`) — LLM/AEO friendly |
| **Honest disclaimer** | "Stars indicate popularity, not quality, security, or suitability" |
| **Search** | Fast, global |

### What it does well

- **Trust through transparency.** It shows the raw number and the delta, and says what the number does *not* mean.
- **Time-series is the product.** One star count is boring; "41,471 stars this month" is a story.
- **Cheap to maintain.** GitHub API + a static data repo. No editorial per project.
- **AEO-friendly.** Markdown endpoints are trivially crawlable and quotable.

### What it doesn't do

- No pricing, no free tier, no "can I actually use this for free?"
- No AI inference usage (tokens), no HF downloads, no arena Elo.
- No paid → free mapping ("alternative to X").
- No fixed daily snapshot with rank movement; trends are rolling.
- No comparison pages, no commercial-rights data.
- Desktop/developer-oriented; not built for low-bandwidth mobile.

---

## 2. Reference 2 — saasisdead.si

### What it is

"R.I.P. SaaS" — 455 paid products mapped to **1,015 open-source alternatives**, with live GitHub numbers and list prices. Strong brand voice.

### Features worth studying

| Feature | Detail |
|---|---|
| **Paid → alternative mapping** | Every product page (`/notion`) lists open-source replacements |
| **Price shown** | "$16", "$20", "Free" next to each paid product |
| **Category pages** | 17 categories with paid-product counts |
| **⌘K search** | Search every entry from anywhere |
| **Just launched** | Newly added alternatives |
| **The Graveyard** | Dead/abandoned SaaS — a content hook, not just a list |
| **"Haunt your website"** | Embeddable badge/widget for backlinks |
| **Guides** | SEO content ("Top 10 self-hosted Google Analytics alternatives") |
| **Submit a project** | UGC pipeline |
| **Share buttons** | Prewritten X / LinkedIn / email text |
| **Merch** | 17 items — brand monetization |
| **Data transparency** | Prices checked on vendor site, with a "prices change" caveat |
| **About and data** | Explains sourcing |

### What it does well

- **The mapping is the product.** Users arrive with a paid tool in mind, not a category.
- **Brand voice creates sharing.** "SaaS is dead" is a sentence people repeat.
- **Multiple monetization surfaces** that don't require traffic scale: merch, embeds, future sponsors.
- **Editorial restraint.** It doesn't pretend to rank; it maps.

### What it doesn't do

- No free-tier limits (watermark, credits, resolution, rate limits).
- No commercial-rights data.
- No score, no daily movement, no history.
- No AI-specific metrics (tokens, Elo, downloads).
- No compare pages by constraint.
- No dated change tracking ("this free tier shrank").
- Merch works because the brand is strong; copying it early would be premature.

---

## 3. Feature matrix

| Feature | Best of JS | saasisdead | TAAFT / Futurepedia | **Us (planned)** |
|---|---|---|---|---|
| Catalog | 3,683 projects | 455 products / 1,015 alts | Thousands | 100 → 500 |
| Categories | ✅ tags | ✅ 17 | ✅ | ✅ 4 → 8 |
| Search | ✅ | ✅ ⌘K | ✅ | ✅ client index |
| Paid price shown | ❌ | ✅ | Partial | ✅ |
| **Free-tier limits** | ❌ | ❌ | ❌ | ✅ **wedge** |
| **Watermark / rights** | ❌ | ❌ | ❌ | ✅ **wedge** |
| **Composite score** | ❌ (stars) | ❌ | ❌ | ✅ **wedge** |
| **Daily fixed snapshot** | ❌ (rolling) | ❌ | ❌ | ✅ **wedge** |
| **Rank movement + history** | Trends | ❌ | ❌ | ✅ **wedge** |
| AI usage (tokens) | ❌ | ❌ | ❌ | ✅ |
| HF downloads / Elo | ❌ | ❌ | ❌ | ✅ |
| Paid → free mapping | ❌ | ✅ | ❌ | ✅ |
| Compare pages | ❌ | Partial | ❌ | ✅ |
| **Hosting type** | ❌ | Self-host focus | ❌ | ✅ **wedge** |
| **Free-tier change tracking** | ❌ | Graveyard (SaaS) | ❌ | ✅ **wedge** |
| Answer box / AEO | ❌ | ❌ | ❌ | ✅ |
| `.md` / LLM endpoints | ✅ | ❌ | ❌ | ✅ |
| Embeddable badge | ❌ | ✅ "haunt" | ❌ | ✅ |
| Newsletter | — | ❌ | ✅ | ✅ |
| Submit a tool | — | ✅ | ✅ | Phase 3 |
| Mobile / low bandwidth | Desktop | Desktop | Heavy | ✅ **wedge** |
| Open data / API | ✅ | About/data | ❌ | Phase 5 |

---

## 4. The gaps we exploit

### Gap 1 — Nobody defines "free"

Every directory says "free". None says:

- watermark: yes/no
- resolution cap: 720p/1080p/4K
- credits: 3/month vs 100/day
- commercial rights: allowed / not allowed / public outputs only
- rate limit: 10 req/min
- what changed since last month

**This is the product.** The directory is the wrapper; the free-tier truth is the value.

### Gap 2 — AI usage data is fragmented

- Best of JS: GitHub stars only.
- OpenRouter: tokens, but no editorial layer.
- HF: downloads, but no comparison.
- Arena: Elo, but no pricing or limits.

Nobody joins **usage + quality + free-tier generosity** into one number. That's Free Score.

### Gap 3 — Rankings are static or rolling

"Best AI tools 2026" articles rot. Best of JS has rolling trends but no fixed daily snapshot. Nobody says "ranked at 12:00 UTC, moved 4 places since yesterday."

A **timestamped daily snapshot** is both a user feature and an AEO citation magnet.

### Gap 4 — Paid → free is mapped, but not by constraint

saasisdead maps Notion → alternatives. It doesn't answer "which alternative has no watermark and allows commercial use?" That's the question a creator actually asks.

### Gap 5 — Free tiers shrink silently

Tools cut free tiers constantly. Nobody tracks the deltas. A "free tier graveyard" (borrowed from saasisdead's SaaS Graveyard, applied to limits) is a newsletter, a content engine, and a trust signal in one.

### Gap 6 — Hosting type is invisible

"Downloadable vs cloud-only vs inbuilt" changes privacy, cost, and offline use. No directory segments by it. We do.

### Gap 7 — AEO is an afterthought

Directories are JS-heavy catalogues. Answer engines want dated, structured, quotable facts. Best of JS accidentally gets this right with `.md` endpoints; nobody else does.

### Gap 8 — Mobile and low bandwidth

TAAFT and Futurepedia are heavy. Best of JS is desktop-developer. Our core growth markets (India, Brazil, SEA) are mobile-first. A < 100 KB page is a competitive advantage.

---

## 5. What to borrow (by phase)

### Phase 2 — cheap, high value

| Borrow | From | Implementation |
|---|---|---|
| Trend windows (24h / 7d / 30d / 90d) | Best of JS | `metrics_daily` deltas; tabs on leaderboard |
| "Newly added" section | Both | `entities.created_at` < 14 days |
| Catalog stats + exact timestamp | Best of JS | Footer: "100 models · updated 12:00 UTC" |
| `.md` endpoints | Best of JS | `/models/[slug].md` via rewrite → markdown route |
| Prewritten share text | saasisdead | `ShareButtons` with score + savings |
| "Popularity ≠ quality" disclaimer | Best of JS | Methodology block on every score |
| Price + "checked on" date | saasisdead | `paid_price_monthly` + `price_checked_at` |

### Phase 3 — monetization

| Borrow | From | Implementation |
|---|---|---|
| Free-tier graveyard | saasisdead (adapted) | `/changes` — "free tiers that shrank this week" |
| Guides | saasisdead | "Self-hosted X alternatives" style SEO pages |
| Submit a tool | saasisdead | Form + moderation queue |
| Category counts | Both | "Developer: 26 models" |

### Phase 4 — growth

| Borrow | From | Implementation |
|---|---|---|
| Hall of Fame | Best of JS | All-time top 100 |
| Embed badge | saasisdead "haunt" | "Free Score 92" widget |
| Public data/API | Best of JS | `/api/v1` + data page |
| Monthly archive | Best of JS | `/rankings/2026/12` |

### Phase 5+

Merch, featured listings, sponsor slots. **Only after audience** — saasisdead's merch works because the brand already travels.

---

## 6. What not to copy

| Don't | Why |
|---|---|
| Merch at launch | Needs brand equity; costs cash and attention |
| Star count as quality | Best of JS explicitly disclaims it; we need a real score |
| A "graveyard" joke without data | Cute once, useless if not maintained |
| Heavy JS catalogue UI | Kills our mobile/low-bandwidth advantage |
| Paid "verified" listings that change rank | Destroys the trust the whole model depends on |
| Infinite scroll as the only pagination | Crawlers can't reach page 2 |
| Category sprawl (17 at launch) | 4 focused categories beat 17 thin ones |

---

## 7. Positioning

> **Best of JS tracks GitHub stars. saasisdead maps paid SaaS to open source.**
> **We track what "free" actually means for AI — daily.**

Three sentences that must appear on the homepage:

1. "Free is not a price. It's a set of limits."
2. "Every model, scored on what you actually get — updated daily at 12:00 UTC."
3. "Find the free stack that replaces what you pay for."

---

## 8. Implications for the build spec

These are **additions to `09-build-spec.md`**, all cheap:

1. **`.md` route per entity** — `/models/[slug].md` (rewrite to a route handler). Phase 2.
2. **Trend windows** — store `rank` + `score` daily; compute 1/7/30/90-day deltas on read. Phase 2.
3. **"Newly added"** — `created_at` filter on home. Phase 2.
4. **Catalog stats** — count + `max(ingested_at)` in footer. Phase 2.
5. **Share buttons** — text template with score + rank. Phase 2.
6. **Price checked date** — add `price_checked_at` to `entities`. Phase 2.
7. **Free-tier graveyard** — Phase 3 (`/changes`).
8. **Guides / submit / hall of fame / embed** — Phase 3–4.

Nothing here changes the Phase 0–2 architecture. It adds two columns, two routes, and three UI blocks.

---

## 9. Sources

- bestofjs.org — homepage, catalog stats, trends, monthly ranking (fetched 2026-12-09)
- saasisdead.si — homepage, categories, product pages, graveyard, merch (fetched 2026-12-09)
- Prior research: TAAFT ~4.5M visits/mo, Futurepedia ~528K, Toolify ~370K (Nov 2025–Oct 2026)

Numbers change; re-check quarterly.
