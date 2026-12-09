# 02 — Operating Model

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09

How the business is run: who owns what, on what cadence, with which metrics. Designed for **one human + an AI workforce**, so every function must have a written procedure and a measurable output.

---

## 1. Operating principles

1. **One owner per function.** Even if the "owner" is an agent, accountability is named.
2. **Every function has one primary metric.** If a function has five KPIs, it has none.
3. **Written before built.** Spec → schema → code. No feature starts as a conversation.
4. **Gates, not deadlines.** A phase ends when its gate passes, not when the calendar says so.
5. **Ship weekly.** Something user-visible every week after Phase 1.
6. **Trust is the asset.** Data accuracy and editorial independence outrank revenue.
7. **Automate the repeatable, hand-curate the judgment.** Cron does numbers; humans verify free-tier facts.

---

## 2. Function map

| Function | Owner | Primary metric | Cadence |
|---|---|---|---|
| Management | Founder | Phase gate hit rate | Weekly |
| Product | Founder | Weekly free-stack decisions | Weekly |
| Engineering | Founder + build agent | Deploy success rate, CI green | Daily |
| Testing / QA | Review bots + founder | Escaped defects per release | Per PR |
| Data curation | Founder + research agent | % entities verified < 30 days | Weekly |
| SEO | SEO agent + founder | Indexed pages, organic clicks | Weekly |
| AEO | AEO agent + founder | Tracked AI citations (20 prompts) | Weekly |
| Marketing | Founder | Qualified sessions, newsletter subs | Weekly |
| Sales / Partnerships | Founder | Sponsor conversations, signed deals | Weekly |
| Revenue ops | Founder | MRR, EPC, payout reconciliation | Monthly |
| Ads | Founder | RPM, viewability, revenue/1k sessions | Monthly |
| Affiliate | Founder | Outbound CTR, EPC, approval count | Weekly |

---

## 3. Management

### Decision rights

| Decision | Who decides | Who is consulted |
|---|---|---|
| Phase gate pass/fail | Founder | Data (metrics), not opinion |
| New feature in current phase | Founder | Product rules (§4) |
| Stack/dependency change | Founder | ADR required |
| Monetization placement | Founder | Guardrails §04 |
| Content publication | Founder (final) | Content bot (draft) |
| Data corrections | Founder | Source evidence required |

### Cadence

| Ritual | When | Output | Time |
|---|---|---|---|
| **Daily check** | Morning | Cron status, errors, overnight signups | 10 min |
| **Weekly review** | Monday | KPI dashboard, one decision, one experiment | 45 min |
| **Monthly business review** | 1st of month | Revenue, costs, phase progress, kill/continue | 90 min |
| **Quarterly strategy** | Every 3 months | Phase plan, pricing, hub expansion | 3 h |

### Phase gate protocol

1. Metrics pulled from dashboard, not memory.
2. Gate written in `README.md` is the only criterion.
3. **Fail = stop and change one variable** (category, hook, or audience). Never "push harder" on the same failing thesis.
4. Decision logged in `docs/decisions/` with date and evidence.

---

## 4. Product

### Intake

Every idea enters as a one-paragraph problem statement:

```
Problem: <who> cannot <job> because <obstacle>.
Evidence: <analytics / search query / user email>.
Smallest test: <what we could ship in ≤ 2 days>.
```

Ideas without evidence go to `backlog/` and are reviewed monthly. No idea enters a phase without evidence.

### Prioritization (RICE-lite)

`Score = (Reach × Impact × Confidence) ÷ Effort`

- Reach = monthly sessions affected
- Impact = 1 (minor) / 2 (moderate) / 3 (major)
- Confidence = 0.5 / 0.8 / 1.0
- Effort = agent-days

Only the top item per week is worked on. Everything else waits.

### Feature freeze rule

If a feature is not in the current phase's numbered list (F0.x–F3.x), it **does not get built**. It goes to the backlog. This is the single most important product rule — it protects the schedule and the architecture.

### Definition of Ready (before coding)

- [ ] Problem statement with evidence
- [ ] Zod schema change identified (or "none")
- [ ] Data source identified (or "none")
- [ ] SEO impact assessed (new URL? canonical? schema?)
- [ ] Acceptance criteria written as testable statements
- [ ] Rollback plan (flag? revert?)

### Definition of Done (before merge)

- [ ] Acceptance criteria pass
- [ ] Unit tests for logic, snapshot for markup
- [ ] Lighthouse ≥ 95 on affected route
- [ ] Bundle budget respected
- [ ] Metadata + JSON-LD present (if page)
- [ ] Empty / loading / error states implemented
- [ ] Analytics event added (if interactive)
- [ ] Docs updated (schema, ADR, or template)

---

## 5. Engineering

### Workflow

```
issue → branch (feat/F2.10-entity-page) → PR → CI → review bot → human review → squash merge → preview deploy → prod
```

- **Trunk-based.** Short-lived branches (< 2 days).
- **Small PRs.** < 400 changed lines. Larger = split.
- **No direct pushes to `main`.** Branch protection on.
- **Conventional commits** (`feat:`, `fix:`, `chore:`, `docs:`, `perf:`).
- **One dependency upgrade per PR.** Never bundled with features.

### Environments

| Env | Purpose | Data | URL |
|---|---|---|---|
| Local | Development | Seed fixtures | localhost |
| Preview | Every PR | Read-only prod replica or fixtures | `*.vercel.app` |
| Production | Live | Neon prod branch | freerank.dev |

### Release

- Continuous deploy on merge to `main`.
- Database migrations run **before** app deploy, forward-only, additive-first.
- Breaking changes use expand → migrate → contract across two releases.
- Every release tagged; rollback = redeploy previous tag + reverse-safe migration.

### On-call (solo reality)

- Cron failure → email alert to founder (Sentry + GitHub Actions notification).
- Site down → uptime monitor (Better Stack free / UptimeRobot) → SMS.
- Response target: same day for P1, 72 h for P2.

---

## 6. Testing / QA

### Test pyramid

| Layer | What | Tool | Coverage target |
|---|---|---|---|
| Unit | Free Score math, formatters, parsers, slug rules | Vitest | 90% on `packages/scoring`, `lib/` |
| Contract | Zod schemas vs API payloads | Vitest + fixtures | 100% of ingestion sources |
| Integration | Query layer against test DB | Vitest + Neon branch | Critical queries |
| E2E | Calculator, search, filters, `/go/` redirect | Playwright | 8–12 critical paths |
| Visual | Entity page, hub, leaderboard at 3 breakpoints | Playwright screenshots | Key templates |
| Performance | Lighthouse CI per PR | Lighthouse CI | ≥ 95 mobile |
| Accessibility | axe on key templates | Playwright + axe | 0 serious violations |
| Content | Duplicate text, missing metadata, thin pages | Custom script | 0 failures |

### What we do **not** test

- Third-party API internals (mock them).
- HeroUI components (trust upstream; test our wrappers).
- Static legal pages beyond link checking.

### Data QA (the real risk)

| Check | Rule | Action on fail |
|---|---|---|
| Freshness | Every entity `last_verified_at` < 30 days | Flag in admin, show "may be stale" |
| Source presence | Every metric has `source` + `as_of` | Block publish |
| Sanity ranges | Downloads ≥ 0, score 0–100, rank ≥ 1 | Reject ingestion batch |
| Cross-source conflict | OpenRouter vs HF name mismatch | Manual review queue |
| Score drift | Daily change > 15 points | Alert, require explanation |
| Dead links | Outbound URL returns 4xx/5xx | Auto-pause offer, alert |

---

## 7. SEO

### Technical baseline (Phase 2)

- Server-rendered content for every indexable page.
- `generateStaticParams` for all entity slugs.
- Unique `generateMetadata` per page (title ≤ 60 chars, description 140–160).
- Canonical on every page; filter/sort combos canonicalize to base.
- Dynamic `sitemap.ts` with `lastModified` from data.
- `robots.ts` allows crawling; blocks `/go/`, `/api/`, admin.
- Real 404 via `notFound()`.
- JSON-LD: `SoftwareApplication`, `ItemList`, `BreadcrumbList`, `Organization`, `WebSite`.
- Internal linking: hub → entity → alternatives → compare → hub (≤ 3 clicks).
- `hreflang` only when translated content exists.

### Content ops

| Page type | Min unique words | Refresh | Owner |
|---|---|---|---|
| Entity | 300 | Daily data, monthly copy | Content agent + founder |
| Category hub | 500 | Monthly | Founder |
| Alternatives | 400 | Monthly | Content agent |
| Compare | 350 | Monthly | Content agent |
| Leaderboard | 150 + table | Daily (auto) | System |

### Weekly SEO review

1. Search Console: new queries with impressions but CTR < 1% → rewrite title.
2. Pages with position 5–15 → add internal links, expand copy.
3. Crawl errors → fix within 7 days.
4. Indexed vs published ratio → investigate drops.
5. Core Web Vitals field data → fix regressions.

### Index hygiene

- No index bloat: every published page must have ≥ 1 internal link and unique value.
- Delete → 410 or 301, never soft-404.
- Slug changes → redirect table + 301, forever.

---

## 8. AEO (Answer Engine Optimization)

### Why it's separate

Search engines rank pages; answer engines **cite facts**. AEO rewards structure, dates, numbers, and corroboration.

### Baseline prompt set (fixed, 20 prompts)

Examples:
- "best free alternative to Midjourney"
- "free LLM API with no rate limit"
- "is CapCut free without watermark"
- "cheapest way to run Llama locally"
- "free AI video generator with commercial rights"

Run weekly across ChatGPT, Perplexity, Gemini, Copilot. Log: cited? position? which source won?

### On-page AEO rules

- **Answer box** in first 100 words: direct answer, one sentence, then detail.
- Every claim has a number + date ("As of 2026-12-09, …").
- Comparison tables in raw HTML.
- Definitions in `<dl>` or clear headings ("What does free mean here?").
- `llms.txt` listing key pages + data endpoints.
- AI crawlers allowed: GPTBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot.
- Author/editorial page with real identity and methodology.

### Off-page AEO

- Get mentioned on Reddit, Hacker News, Wikipedia-adjacent lists, GitHub READMEs.
- Publish a citable dataset page ("Free AI Model Index — open data").
- Respond to journalists/newsletter authors with data.
- Keep entity names consistent everywhere (`sameAs` in schema).

### Measurement

| Metric | Tool | Target |
|---|---|---|
| Citations in 20 prompts | Manual sheet | 5+ by Phase 4 |
| AI referral sessions | Umami referrer segments | Growing MoM |
| Branded search volume | Search Console | Growing MoM |
| `llms.txt` fetches | Server logs | Presence |

---

## 9. Marketing

### Positioning

> "You're paying $840/year for AI tools. Here's the free stack that replaces them."

### Channel plan

| Channel | Role | Cadence | Effort |
|---|---|---|---|
| SEO | Compounding acquisition | Continuous | Medium |
| AEO | New distribution | Continuous | Low |
| Newsletter (`/changes`) | Retention + sponsorship | Weekly | Medium |
| X / Twitter | Data threads, launch | 3×/week | Low |
| Reddit (r/LocalLLaMA, r/artificial) | Credibility, traffic spikes | 2×/month | Low |
| Hacker News | Launch moments only | 2–3×/year | Low |
| Product Hunt | One launch | Once | Medium |
| LinkedIn | B2B/sponsor audience | 1×/week | Low |
| YouTube Shorts / Reels | Later (Phase 5) | — | High |

### Content engine (not ad-hoc posting)

| Asset | Source | Frequency |
|---|---|---|
| Weekly leaderboard image | Auto-generated from data | Monday |
| "Free tier changed" post | `/changes` data | Weekly |
| Data thread ("X% of free traffic goes to one model") | Ingestion data | Bi-weekly |
| Savings card | Calculator output | On share |
| Comparison carousel | Top compare pages | Monthly |

### Launch sequence

1. Soft launch to newsletter + friends → fix bugs.
2. Show HN (Tuesday–Thursday, 8–10am ET).
3. r/LocalLLaMA + r/artificial (value-first post, not link drop).
4. Product Hunt (full asset pack).
5. X thread with the strongest data point.
6. LinkedIn summary for the marketing crowd.

Each launch uses a **unique OG image**, never a bare link.

---

## 10. Sales / Partnerships

### Two motions

| Motion | Who | Goal |
|---|---|---|
| **Inbound** | `/partners` page + rate card | Sponsors find us |
| **Outbound** | Founder emails | 10 targets/week once traffic > 5k |

### Sponsor pipeline stages

`lead → contacted → interested → proposal → negotiation → signed → live → renewed`

Tracked in a simple table (Notion/Airtable free). Fields: company, contact, stage, value, next action, date.

### What sponsors buy

| Product | 20k visits | 100k visits |
|---|---|---|
| Featured listing (category) | $150–300/mo | $500–1,000/mo |
| Category takeover | $300–500/mo | $1,000–2,000/mo |
| Newsletter sponsorship | $25–40 CPM | $25–40 CPM |
| Verified badge (labeled) | $99–199 once | $199–399 once |
| Compare-page placement | $200/mo | $600/mo |

### Rules

- Ranking position is **never** for sale.
- Sponsored content labeled + `nofollow`.
- One sponsor per category at a time (scarcity + clarity).
- Contract: month-to-month first, 3-month discount after proof.

### Affiliate applications (Phase 1, before traffic)

Target 8–10: ElevenLabs, HeyGen, Descript, Synthesia, Canva, Framer, RunPod, Vast.ai, Jasper, Writesonic. Expect rejections without traffic; reapply at 5k visits. Track: program, status, commission, cookie window, payout threshold, contact.

---

## 11. Revenue operations

### Streams

| Stream | Share (Y1) | Payout | Tracking |
|---|---|---|---|
| Affiliate | 45% | Net 30–60 | Network dashboards + internal clicks |
| Sponsorship | 35% | Invoice, Net 15–30 | Contracts sheet |
| Ads | 15% | Net 30 (AdSense) | AdSense + Umami |
| Data/API | 5% | Invoice | Later |
| Pro subscriptions | 0% (Phase 6) | Paddle/Lemon Squeezy or Razorpay | Subscription dashboard |

### Pro subscriptions (Phase 6 — not Year 1)

- **What it is:** a workflow layer on the free directory — advanced filters, hourly metrics, region-wise usage, saved views, alerts, CSV export, API. The core facts and rankings stay free and crawlable.
- **Auth:** Google OAuth via Auth.js. No passwords.
- **Payments:** Paddle or Lemon Squeezy as merchant of record for global VAT/GST; Razorpay for India domestic. Decide at Phase 6.
- **Pricing hypothesis:** $6/mo or $60/yr global; ₹399/mo or ₹3,999/yr India; Team $19/mo later.
- **Gate:** 10k sessions/mo, 1,000 newsletter subs, 20+ explicit requests. Until then, waitlist only.
- **Unit economics:** 100 subs × $6 = $600 MRR, ~$540 net after fees, < $25 marginal infra.
- **Churn target:** < 5%/mo. Seven-day refund in the first month.
- **Never:** paywall the directory, sell rank, or let Pro change scoring.

### Monthly close (1 hour)

1. Export affiliate + ad revenue.
2. Reconcile against internal click data (sanity check EPC).
3. Record costs (hosting, domain, tools).
4. Update runway + break-even.
5. One decision: what to double down on.

### Forecasting

- Model revenue as `sessions × RPM + clicks × EPC + sponsor MRR`.
- Use trailing 3-month averages, not best month.
- Keep three scenarios: conservative / base / upside.

---

## 12. Ads

### Policy

- **Never above the fold on mobile.** Content first.
- Max 2 units per page; no interstitials, no pop-ups.
- No ads on entity pages until Phase 5 (they cannibalize affiliate CTR).
- Ads.txt maintained; consent handled by analytics choice (cookie-free = no banner needed for analytics, but ad networks may require CMP).

### Providers

| Provider | When | Notes |
|---|---|---|
| AdSense | Phase 3 | Easiest, low RPM |
| Ezoic | 10k+ sessions | Better RPM, slower |
| Mediavine / Raptive | 50k+ sessions | Best RPM, strict quality |
| Direct | 100k+ | Highest, requires sales |

### Measurement

- Revenue per 1,000 sessions (RPM), not raw revenue.
- Track ad-induced CLS — must stay < 0.05.
- Kill any unit that reduces affiliate CTR more than it earns.

---

## 13. Affiliate

### Architecture (build in Phase 0)

All outbound links → `/go/[offerId]` → log → 302 to `affiliateUrl ?? destinationUrl`.

### Link governance

| Rule | Enforcement |
|---|---|
| No direct vendor links in content | Lint rule + code review |
| `rel="sponsored nofollow noopener"` | Component default |
| Disclosure above fold | `AffiliateDisclosure` component required |
| 302 not 301 | Route handler |
| Paused program → link still works | Fallback to destination |
| Dead destination → auto-pause | Daily link checker |

### Program management

Per program: commission type, rate, cookie window, payout threshold, approval status, terms URL, last verified date. Review quarterly — rates change.

### Compliance

- FTC 16 CFR 255 (US), ASA (UK), ASCI (India): clear, conspicuous disclosure.
- Disclosure text: "We may earn a commission if you buy through our links. This never affects our rankings."
- Editorial policy page linked from every disclosure.
- No fake scarcity, no fake reviews, no hidden paid placement.

---

## 14. KPI dashboard (single page)

| Area | Metric | Source | Target (Phase 4) |
|---|---|---|---|
| Traffic | Organic sessions | Umami + GSC | 10k/mo |
| Traffic | Indexed pages | GSC | 80% published |
| Engagement | Calculator completion | Event | ≥ 35% |
| Engagement | Outbound CTR | `/go/` logs | ≥ 3% |
| AEO | AI citations | Manual | 5+ |
| Audience | Newsletter subs | Resend | 1,000 |
| Revenue | MRR | Stripe/manual | $300+ |
| Revenue | EPC | Clicks × revenue | ≥ $0.15 |
| Quality | Escaped defects | Issues | 0 P1 |
| Ops | Cron success | Actions | 100% |

---

## 15. Escalation

| Situation | Action | Owner |
|---|---|---|
| Cron fails 2 days | Manual run + fix before next cycle | Founder |
| Data error published | Correct, add note, post-mortem | Founder |
| Site down > 15 min | Rollback deploy, status note | Founder |
| Affiliate program terminates | Switch to direct, no content change | Founder |
| Traffic drop > 30% WoW | GSC + deploy diff + manual action check | Founder |
| Legal/compliance complaint | Remove content pending review, consult | Founder |
