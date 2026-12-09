# 06 — Global Reach

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09

Who the audience is by country, how the product adapts to them, and what that means for performance, language, payments, and compliance.

---

## 1. Market reality

| Fact | Number | Implication |
|---|---|---|
| Global AI tool site visits (2025) | 125.7B (+46% YoY) | Category is growing fast |
| US share | 26.9B (21.4%) | Highest RPM, most competitive |
| India share | 11.96B (9.5%, #2) | Best growth + volume market |
| Brazil | 7.0B (#3) | Large, mobile-first |
| Germany | #4 | High RPM, English-tolerant |
| China | 15th (2.4B) | App-first; skip web |

**Key insight:** traffic growth comes from mobile-first, price-sensitive markets (India, Brazil, SEA, Africa). Revenue comes from US/UK/DE/CA/AU. The product must serve both: **cheap to load, globally readable, locally priced.**

---

## 2. Market tiers

| Tier | Countries | Role | Strategy |
|---|---|---|---|
| **T1 — Revenue** | US, UK, CA, AU, DE, NL, SG | Highest RPM/EPC | English content, sponsor targets, premium affiliate |
| **T2 — Growth** | India, Brazil, Indonesia, Mexico, Philippines, Vietnam, Nigeria, Pakistan | Volume + growth | Mobile-first, low bandwidth, local pricing display, translated hubs later |
| **T3 — Opportunistic** | Rest of world | Long tail | English only, no extra investment |

**India is the beachhead for growth**, not just because of volume but because "free AI tools" interest is highest there relative to paid alternatives — exactly the product thesis.

---

## 3. Localization strategy

### URL structure (decide in Phase 0, ship content later)

```
/                 English (default, x-default)
/hi               Hindi
/pt-br            Portuguese (Brazil)
/id               Indonesian
/es               Spanish
/vi               Vietnamese
```

**Rules:**
- Subfolders, not subdomains (authority consolidation).
- `hreflang` tags only for pages that actually exist in that language.
- Never machine-translate without review — thin translated pages hurt more than they help.
- Translate **hubs and top 50 entities first**, not everything.

### Rollout order

| Wave | Languages | Trigger |
|---|---|---|
| 1 | English | Launch |
| 2 | Hindi, Portuguese (BR) | 10k sessions/mo, > 15% from those countries |
| 3 | Indonesian, Spanish | 50k sessions/mo |
| 4 | Vietnamese | Only if data shows demand |

### What localizes

| Element | Localize? | Why |
|---|---|---|
| Free-tier limits | ✅ | Core value |
| Prices ("₹0/month") | ✅ | Trust |
| "Updated at" time | ✅ | Timezone |
| Category names | ✅ | Search behavior differs |
| Editorial copy | ✅ (reviewed) | Quality |
| Model specs | ❌ | Universal |
| Benchmarks | ❌ | Universal |

---

## 4. Currency and pricing display

- Detect locale via `Accept-Language` + `Intl`, not IP alone.
- Show **local currency** alongside USD: "Free · paid plan ~$20/mo (₹1,699)".
- Use `Intl.NumberFormat` with locale + currency.
- Never auto-convert live — store a static FX snapshot refreshed weekly, label the date.
- For India: show ₹ and note GST if the vendor charges it.

---

## 5. Low-bandwidth & mobile-first

| Constraint | Design response |
|---|---|
| 3G / unstable 4G | < 100 KB JS, < 500 KB total, no hero video |
| Mid-range Android | Test on Moto G profile, not iPhone |
| Small screens (360px) | Cards not tables, sticky CTA, bottom sheets |
| Expensive data | No autoplay, lazy images, system-font fallback |
| Offline / flaky | Service worker caches last leaderboard (P2) |
| Old browsers | Baseline widely available; graceful degradation |

### Performance targets by network

| Network | LCP target | Total weight |
|---|---|---|
| 4G | < 1.5 s | < 400 KB |
| 3G | < 2.5 s | < 500 KB |
| Slow 3G | < 4 s (usable) | < 500 KB |

---

## 6. Payments and payouts by region

### Receiving money (as an individual in India)

| Source | Method | Notes |
|---|---|---|
| Affiliate networks | Payoneer / Wise / bank EFT | Keep FIRC for each USD payment |
| AdSense | Bank transfer (INR) | Tax withheld per treaty; file W-8BEN |
| Direct sponsors | Invoice + bank transfer / Wise | May require GST if > threshold |
| API licensing | Invoice | Later |

### Paying for services

- Use a card that supports international transactions (many Indian debit cards fail).
- Prefer USD-billed services; INR billing often adds markup.
- Keep every invoice for input tax credit if GST-registered later.

---

## 7. Compliance by region

| Region | Law | What it means here |
|---|---|---|
| EU/EEA | GDPR | Lawful basis for email, deletion rights, data map, cookie-free analytics preferred |
| UK | UK GDPR + ASA | Same as GDPR; ad disclosure rules |
| India | DPDP Act 2023 | Consent for personal data, notice, grievance officer at scale |
| Brazil | LGPD | Similar to GDPR; Portuguese privacy notice eventually |
| US | CCPA/CPRA (California) | Opt-out of sale (we don't sell data), privacy notice |
| Global | FTC / ASCI | Affiliate disclosure, no deceptive claims |

**Minimum viable compliance (Phase 1):**
- Privacy policy covering email + analytics.
- Terms of use.
- Affiliate disclosure component.
- Double opt-in + unsubscribe.
- No PII in click logs.
- Data deletion request path (email).

---

## 8. Timezones and the 12:00 refresh

- Cron runs at **12:00 UTC**.
- Display: "Updated 12:00 UTC · 17:30 IST" — local time computed client-side or at build.
- Do **not** promise "12pm your time". Promise UTC and show the conversion.
- Newsletter send time: test 08:00 UTC vs 14:00 UTC; India + EU overlap around 08:00–10:00 UTC.
- "Today" in UI = UTC day, labeled as such where ambiguity matters.

---

## 9. Content and cultural adaptation

| Issue | Approach |
|---|---|
| Tool availability by country | Add `available_in` field; show "Not available in your region" where known |
| Payment methods | Note if a tool requires an international card (major blocker in India) |
| Local alternatives | Surface region-popular tools (e.g., Indian AI tools) in hubs |
| Examples and screenshots | Use neutral examples; avoid US-only references |
| Pricing sensitivity | Lead with "free" and annual savings in local currency |
| Language of free-tier terms | Summarize in plain English; link to source |

---

## 10. Distribution by region

| Region | Channels that work |
|---|---|
| India | WhatsApp shares, Telegram groups, YouTube, LinkedIn, college communities |
| Brazil | Instagram, WhatsApp, YouTube, Portuguese SEO |
| US/UK | Google, X, Reddit, Hacker News, newsletters |
| SEA | Facebook groups, TikTok, mobile-first SEO |
| Global tech | GitHub, Hacker News, r/LocalLLaMA |

**WhatsApp is underrated:** a shareable savings card that works as an image + short link travels further in India/Brazil than a tweet.

---

## 11. Measurement by country

Track in Umami (segmented):

| Metric | Why |
|---|---|
| Sessions by country | Where growth comes from |
| Calculator completion by country | Product-market fit signal |
| Outbound CTR by country | Monetization reality (T2 clicks ≠ T1 revenue) |
| Bounce by device | Mobile UX health |
| Page weight by connection | Performance for real users |

**Decision rule:** optimize content for T2 growth, optimize monetization for T1 revenue. Don't confuse the two.

---

## 12. Global rollout checklist

**Phase 1**
- [ ] English only, but locale-aware formatting utilities
- [ ] Currency display helper
- [ ] Timezone-aware "updated" label
- [ ] Mobile-first at 360px
- [ ] Privacy policy covering EU/India

**Phase 2**
- [ ] `available_in` field on entities
- [ ] Country segmentation in analytics
- [ ] 3G performance test in CI

**Phase 4**
- [ ] `/hi` and `/pt-br` for top hubs
- [ ] `hreflang` for translated pages
- [ ] Localized savings card

**Phase 5**
- [ ] More languages based on data
- [ ] Regional sponsor outreach
- [ ] Local payment notes on paid alternatives
