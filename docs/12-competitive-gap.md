# FreeRank — Competitive Reference & Product Experience Update

**Document:** 12 — Competitive Gap & Feature References  
**Brand:** FreeRank (`freerank.dev`)  
**Updated:** 2026-12-10  
**Status:** Product direction update  
**Primary reference:** SaaS is dead — `saasisdead.si`

> This update expands the existing competitive-gap document. It does not change FreeRank's core promise: make the real limits of free AI visible, comparable, and trustworthy.

---

## 1. Product direction

FreeRank should feel like a distinctive, editorial product rather than another generic AI directory.

The inspiration from SaaS is dead is its **personality + information architecture + useful interactive surfaces**:

- A memorable point of view and confident homepage.
- A large, browsable catalogue organized around categories.
- Strong mapping between a familiar paid product and useful alternatives.
- A dedicated “newly added” discovery surface.
- A themed archive that turns changes into a story.
- A small embeddable widget that lets other websites carry the brand.
- A clear About / methodology page explaining sourcing and inclusion.
- A friction-light project submission flow.
- Shareable, editorially packaged information.

**Do not copy its name, Reaper character, copy, exact visual design, graveyard artwork, or page layouts.** Translate the product patterns into FreeRank's AI/free-tier domain and keep the existing FreeRank identity: the original layered mint-green F mark, white “Free” + mint “Rank”, dark charcoal foundation, and compact icon variant.

### Positioning remains unchanged

**Find the best free AI. Know the real limits.**

FreeRank is not just a list of free AI models. It helps people understand what they can actually do without paying: credits, rate limits, context, speed, watermarks, output caps, commercial rights, hosting and data-use terms.

---

## 2. Reference teardown: SaaS is dead

Research reviewed on 2026-12-10:

- Homepage / product catalogue: https://saasisdead.si/#products
- Just launched: https://saasisdead.si/new
- SaaS Graveyard: https://saasisdead.si/graveyard
- Haunt your website: https://saasisdead.si/haunt
- About and data: https://saasisdead.si/about

### 2.1 Homepage and product catalogue

Observed patterns:

- Strong editorial hero with a clear point of view.
- Category-led catalogue with product counts.
- Featured products inside each category, followed by a “view all” path.
- Paid product prices and number of mapped alternatives are visible in the browse experience.
- Clear paths to Products, Just launched, Graveyard, About and the interactive widget.
- The catalogue makes the relationship between the paid product and its alternatives the primary navigation concept.

**FreeRank adaptation**

Build the homepage around the user's decision, not a generic “AI tools” headline.

Suggested structure:

1. **Hero:** “Find the best free AI. Know the real limits.”
2. Short explanation: compare free usage, limits, quality, rights and hosting before choosing.
3. Primary actions: “Explore free AI” and “Compare alternatives”.
4. **Free AI by category:** AI chat, coding, image, video, audio and agents (only publish categories with enough verified entries).
5. **Popular paid tools → free AI alternatives:** familiar products mapped to usable free options.
6. **Top Free Score today:** ranking with score, movement and verification date.
7. **Recently added:** newly listed models and tools.
8. **Free-tier changes:** meaningful increases, reductions, restrictions and removals.
9. Trust strip: number of entries, last data refresh, methodology and sources.
10. Footer: About, methodology, data policy, submit, API/Markdown endpoints.

Keep the homepage compact and scannable. Do not add a wall of cards just because the reference has a large catalogue.

### 2.2 Just launched (`/new`)

Observed patterns:

- Newly launched projects grouped by month.
- Each listing shows a short description, the paid product(s) it replaces, launch month, GitHub adoption/activity signals, license and last update.
- The page explains its inclusion logic: new projects are surfaced after they demonstrate real traction.

**FreeRank adaptation: `/new`**

Create a chronological “New on FreeRank” feed.

Each entry should show:

- Model/tool name and category.
- One-line use case.
- Provider / creator.
- Date added to FreeRank (distinct from provider launch date).
- Free Score and current rank, if enough data exists.
- Free-tier summary: credits, limits, commercial-use status.
- Hosting type: cloud, downloadable/local or built-in.
- Source links and “last verified” timestamp.
- Optional “replaces / alternative to” links.

Group by month, newest first. Add filters for category and hosting type. Do not use GitHub stars as a proxy for AI quality. Use GitHub activity only as a maintenance/adoption signal where relevant.

**Inclusion rule:** publish only when the tool is usable, the provider/source is identifiable, and its free-tier facts have at least one credible source. Label incomplete facts as unknown rather than guessing.

### 2.3 The Graveyard (`/graveyard`)

Observed patterns:

- A themed catalogue of paid products and their open-source alternatives.
- The paid product's price is visible alongside the named replacement and rival count.
- Category filters and sorting modes create a browseable archive.
- The theme turns a comparison dataset into a memorable destination.

**FreeRank adaptation: `/graveyard` or `/free-tier-graveyard`**

The FreeRank version should track **free tiers that died, shrank or became materially worse**, not make fun of products or claim that a tool is dead when only its free plan changed.

Possible page title: **The Free-Tier Graveyard**  
Supporting line: **Free plans change. Here's what disappeared, tightened or moved behind a paywall.**

Each change record should include:

- Provider and model/tool.
- What changed: credits reduced, rate limit tightened, watermark added, commercial rights removed, model retired, free access removed, or region restriction introduced.
- Previous value → current value.
- Effective date (or “first observed” date when the provider does not publish one).
- Evidence/source URL and checked-at date.
- Confidence: confirmed by provider, corroborated, or community-reported.
- Affected alternatives with similar capabilities and better current free access.
- Clear distinction between “free tier removed” and “product discontinued”.

Sort/filter by most recent, biggest impact, category and change type. Provide a correction/report link.

**Data requirement:** every graveyard item must be backed by a before/after record. No graveyard entry based only on a vague social post or an unverified claim.

### 2.4 Haunt your website: embeddable widget (`/embed`)

Observed patterns:

- A free, no-signup widget configurator.
- Users select a message, size, corner and theme.
- A live preview shows the result.
- Copyable embed code and implementation notes are provided.
- The reference emphasizes privacy, accessibility and low dependency overhead.

**FreeRank adaptation: FreeRank Badge / “Show your free stack”**

Build a small embeddable badge that developers, creators and communities can place on their websites.

Widget ideas:

- **FreeRank score badge:** “FreeRank Score 91” for a listed model/tool.
- **Free stack badge:** “This project runs on free AI tools”.
- **Model card:** name, Free Score, free-tier status and source link.

Configurator options:

- Entity selection (only published entries).
- Size: small / medium.
- Theme: light / dark / auto.
- Alignment/placement instructions.
- Preview and copy code.
- Optional compact or expanded layout.

Implementation requirements:

- No account required for basic embeds.
- No cookies, tracking pixels or visitor profiling.
- Lightweight script or iframe with strict origin and CSP documentation.
- Accessible labels, keyboard support and reduced-motion respect.
- Include a visible attribution link to the relevant FreeRank entry.
- Do not expose private API keys or allow arbitrary HTML injection.
- Rate-limit and cache server-rendered badge data.
- Provide a static image fallback.

**Phase:** design and prototype in Phase 3; release only after stable public entity URLs and caching are in place.

### 2.5 About and data (`/about`)

Observed patterns:

- A human introduction and independent-project positioning.
- Explicit inclusion criteria.
- Clear explanation of data sources and what each metric means.
- A note that prices change and provider pages take precedence.
- Trademark and affiliation disclaimer.

**FreeRank adaptation: `/about` + `/methodology`**

About page should explain:

- What FreeRank does and who it helps.
- Why “free” is not a single yes/no label.
- Who maintains the project and how to contact/report issues.
- Independence and non-affiliation with listed providers.
- How to submit a model/tool or suggest a correction.

Methodology page should explain:

- Eligibility and exclusion criteria.
- How Free Score is calculated, including weights and limitations.
- What usage, benchmark, adoption and free-tier metrics mean.
- Source hierarchy: provider documentation/pricing/terms first, then reliable public datasets, then clearly labelled community reports.
- Verification cadence and “last checked” semantics.
- How unknown, unavailable, not applicable and unverified values differ.
- How corrections are reviewed and how ranking conflicts are handled.
- Why paid placements never affect Free Score or organic rank.

Every factual field should have a source and `asOf` timestamp. Provider terms are authoritative when they conflict with our cached data; make that limitation visible.

### 2.6 Submit a tool

The reference has a lightweight project submission flow without requiring an account.

**FreeRank adaptation: `/submit`**

Required fields:

- Model/tool name.
- Official product URL.
- Provider / creator.
- Category and primary use case.
- Public documentation or pricing/free-tier URL.
- Optional repository URL.
- Short description.
- Submitter email optional, used only for follow-up.

Moderation states: submitted → reviewing → accepted / declined / needs information.

Never publish user-submitted free-tier claims without verification. Do not expose submitter contact information.

**Phase:** Phase 3, after moderation and source-verification workflow exists.

---

## 3. FreeRank information architecture update

Keep the existing core routes and add these destinations deliberately.

| Route | Purpose | Phase |
|---|---|---|
| `/` | Editorial homepage + catalogue entry points | 1–2 |
| `/models` | All models/tools with search and filters | 2 |
| `/models/[slug]` | Entity detail, Free Score and verified free-tier facts | 2 |
| `/models/[slug].md` | Markdown twin for AI/search retrieval | 2 |
| `/categories/[slug]` | Category hub with count, filters and curated picks | 2 |
| `/leaderboard` | Ranked entities with 24h/7d/30d/90d movement | 2 |
| `/new` | Newly added models/tools, grouped by month | 2 |
| `/alternatives/[paid-tool]` | Paid product → free AI alternatives by constraints | 2–3 |
| `/changes` | Free-tier change log and weekly summary | 2 |
| `/graveyard` | Historical removed/reduced free-tier archive | 3 |
| `/about` | Project, independence and contact | 1 |
| `/methodology` | Scoring, sources, inclusion and correction policy | 1–2 |
| `/submit` | Suggest a model/tool or correction | 3 |
| `/embed` | Badge configurator and installation guide | 3 |
| `/api/v1` | Public API and data documentation | 4–5 |

Route naming can be adjusted to match the current app, but use canonical URLs and 301 redirects if an established route changes. Do not create duplicate pages for the same intent.

---

## 4. Homepage experience specification (earlier proposal)

The [Phase 0 redesign](./19-category-first-redesign.md) replaces this homepage sequence and takes priority over the delivery order in section 6. Use [State of JS](https://stateofjs.com/en-US) and [State of CSS](https://stateofcss.com/en-US) as additional editorial references for chapter navigation and visual hierarchy, not as sources of AI rankings or survey data.

### Hero

**Headline:** Find the best free AI. Know the real limits.  
**Body:** Compare AI models and tools by quality, free credits, usage limits, commercial rights and hosting. Make smarter choices without unnecessary subscriptions.

Primary CTA: **Explore free AI**  
Secondary CTA: **Find alternatives**

### Catalogue section

Show a small set of high-value categories with live counts. Each category card should communicate the job-to-be-done, not just display an icon.

### Paid-tool alternative section

Let users start with a tool they already know and see alternatives. Example comparison dimensions:

- Free access available?
- Credits / daily usage.
- Watermark or output restrictions.
- Commercial-use terms.
- Cloud vs local.
- Best use case.
- Last verified.

Avoid implying a free alternative is a complete replacement when it lacks important features.

### Ranking section

Show score and movement together:

- Free Score.
- Rank today.
- Change over 24h / 7d / 30d.
- One-line “why it ranks here”.
- Snapshot timestamp.

Add the disclaimer: **Free Score is a decision aid, not a guarantee of output quality or suitability.**

### Freshness section

Separate these timestamps:

- Provider data last synced.
- Free-tier terms last verified.
- Ranking snapshot generated.

Do not use a single “updated today” label for all three.

---

## 5. Design and brand direction

Keep the original FreeRank logo direction. The reference's lesson is not to imitate its visual identity; it is to make the brand memorable and consistent.

### Keep

- Original layered mint-green F symbol.
- White “Free” + mint “Rank” wordmark.
- Dark charcoal / near-black foundation.
- Compact icon-only mark for mobile and favicon.
- Direct, editorial, slightly playful language.

### Add

- A distinct visual motif for “free-tier changes” (status stamps, timeline markers, before/after rows).
- A consistent entity card system with score, free-tier facts and verification date.
- Strong page-level typography and clear section hierarchy.
- Small, purposeful motion only where it helps explain rank movement or a changed limit.
- Empty, unknown, stale and unverified states designed intentionally.

### Avoid

- Copying the reference site's skull/Reaper/gravestone art or its exact copy.
- Excessive gradients, glow, glassmorphism or decorative animation.
- Dark patterns that make paid alternatives look worse than evidence supports.
- Dense card grids that become unreadable on mobile.
- Treating every new tool as newsworthy before it passes inclusion checks.

---

## 6. Prioritized delivery plan

### Phase 1–2: core experience and trust

- [ ] Update homepage to the editorial hero + category + alternatives + ranking + recent additions structure.
- [ ] Add `/new` with month grouping and reliable inclusion rules.
- [ ] Add category counts and “view all” links.
- [ ] Add `/about` and `/methodology` with source hierarchy and ranking disclosures.
- [ ] Ensure every entity has source links and separate data/terms/ranking timestamps.
- [ ] Add “paid tool → free AI alternatives” entry points and constraint-aware comparison.
- [ ] Add `24h / 7d / 30d / 90d` trend windows where snapshots support them.
- [ ] Add accessible share text for score, rank and free-tier summary.
- [ ] Keep pages fast, crawlable and usable without client-side JavaScript for core content.

### Phase 3: community and shareability

- [ ] Launch `/graveyard` with verified before/after free-tier changes.
- [ ] Launch `/submit` with moderation and verification.
- [ ] Prototype `/embed` badge configurator and static fallback.
- [ ] Add correction/report flow on entity and change pages.
- [ ] Publish useful guides based on real constraint comparisons.
- [ ] Consider newsletter distribution for important free-tier changes.

### Phase 4+: distribution

- [ ] Release public embed badges.
- [ ] Add API/data access and documentation.
- [ ] Add monthly ranking archives and Hall of Fame if history is reliable.
- [ ] Consider community/creator programmes only after the core catalogue has traction.

### Explicitly defer

- Merch.
- Paid featured placement.
- Sponsored ranking positions.
- Complex user accounts.
- Heavy animation or elaborate interactive catalogue.
- A “graveyard” page before the historical change dataset is trustworthy.

---

## 7. Acceptance criteria

The update is complete when:

- [ ] The homepage communicates FreeRank's value in one screen.
- [ ] Users can browse by category or begin with a paid tool they want to replace.
- [ ] `/new` shows when an entry was added and why it qualifies.
- [ ] Every free-tier claim has a source, checked date and confidence/status.
- [ ] The graveyard only contains evidence-backed before/after changes.
- [ ] About and Methodology explain sourcing, scoring, corrections and independence.
- [ ] Mobile navigation and all catalogue surfaces work at narrow widths.
- [ ] Core content is server-rendered and crawlable.
- [ ] Embeds, when launched, are accessible, privacy-respecting and have no secret-bearing client configuration.
- [ ] No paid relationship can influence Free Score or organic ranking.

---

## 8. What we are borrowing vs. what remains uniquely FreeRank

| Pattern | Inspiration | FreeRank expression |
|---|---|---|
| Memorable editorial identity | SaaS is dead | Original FreeRank brand and confident free-first voice |
| Category catalogue | Homepage | AI categories with verified counts and free-tier signals |
| Recently launched feed | `/new` | Newly added AI models/tools grouped by month |
| Paid product mapping | Product catalogue | Paid AI subscription → free alternatives by constraint |
| Themed historical archive | `/graveyard` | Free-tier reductions, removals and restrictions |
| Embeddable widget | `/haunt` | Free Score badge / “powered by free AI” badge |
| Transparent inclusion rules | `/about` | FreeRank eligibility, evidence and verification policy |
| Submit workflow | `/haunt` | Community suggestions with moderation |
| Data transparency | `/about` | Source, `asOf`, confidence and score methodology |

**FreeRank's defensible difference stays the same:** not merely finding an alternative, but proving what the free tier currently allows and showing how that changes over time.

---

## 9. Reference links and research notes

- SaaS is dead homepage / products: https://saasisdead.si/#products
- Just launched: https://saasisdead.si/new
- The SaaS Graveyard: https://saasisdead.si/graveyard
- Haunt your website: https://saasisdead.si/haunt
- About and data: https://saasisdead.si/about

Research notes are based on the public pages reviewed on 2026-12-10. Catalogue counts and individual project data are dynamic and should be rechecked before using them as current claims. This document records product patterns and adaptation ideas, not an endorsement or affiliation.
