# 03 — Cost Model

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09

Cash and time cost, phase by phase, with upgrade triggers. All figures USD unless noted. Assumes India-based founder, paying in USD where required.

---

## 1. Assumptions

| Assumption | Value |
|---|---|
| Work pace | 10–15 h/week (side project) |
| Founder cash rate (opportunity cost, not spent) | $15/h notional |
| Domain | ~$12/year (.com at cost via Cloudflare) |
| Traffic model | 0 → 10k → 50k → 100k sessions/mo over 12 months |
| Ad RPM | $3–6 blended |
| Affiliate EPC | $0.15–0.25 |
| Sponsorship | $150–1,000/mo per slot at 20k–100k visits |

---

## 2. Free-tier ledger (what $0 actually buys)

| Service | Free allowance | Limit that bites first | Upgrade |
|---|---|---|---|
| **Neon Postgres** | 1 GB storage, 100 CU-h/project/mo, 5 GB egress, scale-to-zero | Storage at ~1 GB (years away for this dataset) | Launch $19/mo |
| **Vercel Hobby** | 100 GB bandwidth, serverless limits | **Non-commercial only** — ads/affiliate force upgrade | Pro $20/mo |
| **GitHub Actions** | 2,000 min/mo private, unlimited public | Public repo = effectively unlimited | — |
| **Resend** | 3,000 emails/mo, 100/day, 3 domains | 100/day for launch blasts | $20/mo at 50k emails |
| **Resend Broadcasts** | Unlimited to 1,000 contacts | 1,000 subscribers | $20/mo |
| **Cloudflare** (DNS/CDN/R2) | DNS free, R2 10 GB, 1M requests | R2 egress free | $5/mo at scale |
| **Umami Cloud** | 100k events/mo free tier | 100k events | Self-host or $9/mo |
| **Sentry** | 5k errors/mo, 1 user | 5k errors | $26/mo Team (skip) |
| **GitHub** | Unlimited public/private repos | — | — |
| **Figma** | Free tier (3 files) | Design files | $0 (use free) |
| **Notion/Airtable** | Free personal | Rows | $0 |
| **Plausible/Umami alternative** | Cloudflare Web Analytics free | — | — |

**Everything needed for Phases 0–2 is $0/month.** The only unavoidable cash cost is the domain.

---

## 3. Phase-by-phase cash cost

| Phase | Weeks | Cash cost | What you pay for |
|---|---|---|---|
| **0 Foundations** | 0 (3–5 days) | **$12/yr** | Domain only |
| **1 Validation** | 1–2 | **$0** | Free tiers; Resend test sender or verified domain |
| **2 MVP engine** | 3–6 | **$0** | Neon free, Actions free, Vercel Hobby |
| **3 Monetization** | 7–8 | **$20/mo** | Vercel Pro (commercial use) |
| **4 Growth & AEO** | 9–12 | **$20–40/mo** | Pro + maybe Resend $20 |
| **5 Scale** | 13–24 | **$40–70/mo** | Pro + Resend + Neon Launch ($19) + R2 |
| **6 Network** | 24+ | **$100+/mo** | Second deploy, second domain, more compute |

### Cumulative cash

| Milestone | Total spent |
|---|---|
| End of Phase 1 | $12 |
| End of Phase 2 | $12 |
| End of Phase 3 | $12 + $20×2 = **$52** |
| End of Phase 4 | ~**$132** |
| End of year 1 (base) | ~**$300–400** |

That is the entire cash requirement for year one. The real investment is time.

---

## 4. Time cost

| Phase | Hours | Cumulative | Deliverable |
|---|---|---|---|
| 0 | 20–30 | 30 | Guardrails, shell, CI |
| 1 | 30–40 | 70 | Validation page + calculator |
| 2 | 80–120 | 190 | Automated engine + 100 pages |
| 3 | 30–40 | 230 | First revenue plumbing |
| 4 | 40–60 | 290 | Distribution + AEO |
| 5 | 80–120 | 410 | Second hub |

At 12 h/week: ~8 months to Phase 4. At 25 h/week: ~4 months.

### Time split (Phase 2, the heaviest)

| Work | Share |
|---|---|
| Code (agent-assisted) | 35% |
| **Data curation & verification** | **30%** |
| QA / Lighthouse / SEO fixes | 20% |
| Content writing/editing | 15% |

Data curation is the hidden cost. Budget it explicitly or the site launches with wrong free-tier facts.

---

## 5. Upgrade triggers (spend only when forced)

| Trigger | Metric | Spend | Why |
|---|---|---|---|
| Ads/affiliate go live | First monetized link | Vercel Pro $20 | ToS compliance |
| Subscribers > 1,000 | Resend contacts | Resend $20 | Broadcasts limit |
| DB > 800 MB | Neon storage | Neon Launch $19 | Headroom |
| Traffic > 100k sessions | Bandwidth | Pro usage or Cloudflare | Egress |
| Cron > 2,000 min/mo | Actions minutes | Make repo public | Free unlimited |
| Errors > 5k/mo | Sentry quota | Ignore/downgrade | Not business-critical |
| Need staging DB | Preview isolation | Neon free branches | Already free |

**Rule:** no upgrade before the metric, no annual prepay before 3 months of stable usage.

---

## 6. Revenue model & break-even

### Unit economics

```
Revenue = sessions × ad RPM / 1000
        + sessions × outbound CTR × EPC
        + sponsor MRR
        + newsletter CPM × subs / 1000
```

Base assumptions: RPM $4, CTR 3%, EPC $0.20, sponsor $300 at 20k visits.

### Scenarios (monthly)

| Sessions | Ads | Affiliate | Sponsor | Total | Costs | Net |
|---|---|---|---|---|---|---|
| 1,000 | $4 | $6 | $0 | $10 | $20 | −$10 |
| 5,000 | $20 | $30 | $0 | $50 | $20 | +$30 |
| 20,000 | $80 | $120 | $300 | $500 | $40 | +$460 |
| 50,000 | $200 | $300 | $500 | $1,000 | $60 | +$940 |
| 100,000 | $400 | $600 | $1,000 | $2,000 | $70 | +$1,930 |

Break-even on cash (~$20/mo) arrives around **3,000–5,000 sessions/month**. Break-even on time is much later — treat early revenue as validation, not income.

### Realistic year-one revenue

| Quarter | Sessions/mo (end) | Revenue/mo |
|---|---|---|
| Q1 | 500 | $0–20 |
| Q2 | 3,000 | $50–150 |
| Q3 | 10,000 | $250–500 |
| Q4 | 25,000 | $500–900 |

Year-one total: **$2,000–5,000**. Anyone promising more is guessing.

### Pro tier (Phase 6 — excluded from Year 1)

| Item | Cost | Note |
|---|---|---|
| Google OAuth via Auth.js | $0 | No per-user fee |
| Payments — Paddle / Lemon Squeezy | ~5% + fee | Merchant of record handles global VAT/GST |
| Payments — Razorpay (India) | ~2% | Domestic only |
| Hourly metrics cron | $0–20/mo | 720 runs; fits Actions, Vercel Pro already paid |
| DB growth | < $5/mo | ~50 MB per 1,000 users |
| Build time | 40–60 h | Auth, webhook, entitlements, 3 features |

At $6/mo: **100 subs = $600 MRR**, ~$540 net after fees, marginal infra < $25. Pro is high-margin; the risk is building it too early, not the cost.

**Gate:** 10k sessions/mo, 1,000 newsletter subs, 20+ explicit requests. Until then: waitlist button, no code, ₹0 spend.

---

## 7. Cost control rules

1. **No paid tools in Phases 0–2.** If a free tier exists, use it.
2. **No paid ads** until organic revenue exceeds ad spend by 3×.
3. **No paid SEO tools.** GSC + Ahrefs Webmaster Tools + manual checks.
4. **No paid design tools.** Tailwind + HeroUI + free Figma.
5. **No paid AI API for content** beyond a small monthly budget ($10–20) — use it for drafting, not publishing.
6. **No annual subscriptions** until 3 months of continuous use.
7. **No contractor** until a phase gate is missed for two consecutive weeks due to capacity.
8. **Domain at cost** (Cloudflare Registrar), not a marked-up registrar.
9. **One paid analytics max**, and only if free tier is exceeded.
10. **Track every recurring charge** in a single sheet with a cancel-by date.

---

## 8. Hidden / underestimated costs

| Cost | Reality | Mitigation |
|---|---|---|
| **Data curation time** | 10–20 h for 100 accurate entities, ongoing | Templates + verification workflow + agent drafts |
| **Content editing** | AI drafts need 20–30% rewrite | Budget editing hours, not just generation |
| **Design iteration** | "Make it prettier" is unbounded | Freeze tokens in Phase 0; 2 revision rounds max |
| **Legal pages** | Privacy/terms/disclosure need care | Use vetted templates, review at first revenue |
| **Tax/CA** | First filing complexity | ₹5,000–10,000 one-time when revenue starts |
| **Chargebacks/failed payouts** | Affiliate networks delay | Cash-flow buffer; don't spend accrued revenue |
| **Domain defensives** | Competitors squat variants | Buy 1–2 defensives only after traction |
| **Email deliverability** | Warmup, DMARC, bounces | Set up SPF/DKIM/DMARC in Phase 1 |

---

## 9. Twelve-month cash projection (base case)

| Month | Phase | Spend | Revenue | Cumulative |
|---|---|---|---|---|
| 1 | 0–1 | $12 | $0 | −$12 |
| 2 | 1–2 | $0 | $0 | −$12 |
| 3 | 2 | $0 | $0 | −$12 |
| 4 | 2–3 | $20 | $0 | −$32 |
| 5 | 3 | $20 | $20 | −$32 |
| 6 | 3–4 | $20 | $60 | +$8 |
| 7 | 4 | $25 | $120 | +$103 |
| 8 | 4 | $25 | $200 | +$278 |
| 9 | 4 | $30 | $300 | +$548 |
| 10 | 5 | $40 | $400 | +$908 |
| 11 | 5 | $50 | $550 | +$1,408 |
| 12 | 5 | $60 | $700 | +$2,048 |

Base case: **cash-positive around month 6**, ~$2,000 net by month 12. Conservative case: cash-positive month 9–10. Upside: month 4.

---

## 10. What we deliberately don't spend on

| Item | Why not |
|---|---|
| Paid directory listings | Zero ROI for a directory itself |
| Logo/brand agency | Tokens + wordmark is enough until 50k visits |
| Paid courses | The plan is the course |
| Premium SEO suites | GSC covers 80% of needs |
| Cloud GPU | Not in this product |
| Paid community platform | Resend + a form is enough |
| Mobile app | Web first; PWA later if justified |
| Custom CMS | Drizzle + admin page is cheaper |
