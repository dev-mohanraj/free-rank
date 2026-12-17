# 17 — Product Experience Plan (Phases 0–2)

**Status:** Proposed · **Author:** Mohanraj Venkatachalam · **Updated:** 2026-12-09
**Purpose:** Make the current product coherent and useful before expanding the catalog or automating ingestion. This plan refines the Phase 0–2 sequence in `01-product-overview.md` and `09-build-spec.md`; it does not ask the team to discard work already built.

---

> [Category-first redesign](./19-category-first-redesign.md) takes precedence for Phase 0 navigation and delivery order. Category browsing is the default journey; the calculator remains the guided journey for visitors who know what they pay for.

## 1. Executive recommendation

Build FreeRank as a trustworthy discovery product with a playful sense of progress—not as a points-and-streaks game. Borrow useful patterns from [SaaS Is Dead](https://saasisdead.si/) (concrete paid-product → replacement mapping, category browsing, a distinct editorial voice) and [Best of JS](https://bestofjs.org/) (dated snapshots, trend windows, recently added items, curated tags, and clear context for what a popularity signal means). Do not copy either site's visual identity or present popularity as quality.

The product loop should be:

1. **Discover** a model, tool, category, or paid product to replace.
2. **Understand** the free tier, limits, rights, source, and verification date.
3. **Choose** an alternative based on a use case and constraints.
4. **Track** what changed and why, with dated data rather than an invented streak.
5. **Share** a useful free-stack result without creating an account.

The savings calculator is the main guided journey and needs a product redesign before more calculator features are added. Its current form uses a fixed list of paid tools, hard-coded alternative names, and treats the full subscription price as guaranteed savings. That is not sufficiently useful or honest.

---

## 2. Product direction: playful discovery, not a game economy

### Keep

- A strong “what can I replace?” entry point and clear product/category taxonomy.
- Freshness cues such as **Newly added**, **Newly verified**, and **Rising this week** when backed by an actual timestamp or snapshot.
- Trend windows based on stored metrics (24h, 7d, 30d, 90d) and visible score/rank explanations.
- A compact progress path through the calculator: choose spend → set constraints → compare matches → share/open a result.
- A lightly witty, human editorial voice in empty states and supporting copy, while keeping facts and interface labels calm and literal.

### Avoid

- XP, streak pressure, arbitrary badges, countdowns, confetti, “winner” claims without a defined use case, or points for clicking affiliate links.
- Treating raw popularity, community votes, or clicks as evidence of quality or free-tier generosity.
- Copying SaaS Is Dead’s funeral/anti-SaaS satire as the FreeRank brand. The product's promise is dependable free-tier truth, not the claim that every paid product is dead.
- User accounts to unlock basic discovery. Keep the journey anonymous; share state through URLs and optional local storage.

### Safe mechanics to test

| Mechanic | What it rewards | Required evidence / guardrail |
|---|---|---|
| Rising / falling movement | Actual relative change in a dated snapshot | Show the time window and explain movement; no color-only cues |
| Newly verified marker | Fresh review of a specific fact | Show `verifiedAt` and source; never imply the model itself is new |
| “Build a replacement stack” progress | User completing useful comparison steps | Progress is local UI state, not a quality score; always skippable |
| “Best for…” labels | A clear use case (coding, local use, commercial use) | Curated criteria and evidence, not a paid placement or popularity proxy |
| Shareable stack card | A useful result someone chose to share | No auto-posting, no forced registration, and no unsupported savings claim |

The Free Score remains the only composite ranking score. It must remain versioned, reproducible, and independent of sponsors, clicks, and gamification.

---

## 3. Phase sequence and gates

Phases 0–2 are build phases. Phase 0 is not a substitute for product work, and Phase 1 is not only a waitlist experiment. Audit existing implementation against each gate and close the gaps; do not recreate completed foundations.

### Phase 0 — Consistent product foundation

**Outcome:** the same product looks and behaves like one system across routes, at mobile and desktop sizes, in light and dark themes.

**Work:**

1. Inventory each public route and its typography, spacing, header, button, card, table, and empty/error states. Identify deviations from `15-design-system.md` before polishing individual screens.
2. Consolidate shared page shell, page intro, section, card, button/link, badge, form-field, and data-row patterns. Pages choose composition; they do not invent token values.
3. Adopt the named typography and page-rhythm contract in `15-design-system.md`: root size 16px; H1 28/32px; H2 22/24px; H3 18px; body 16px; supporting 14px; micro 12px; no smaller text or ad hoc fractional sizes.
4. Ship a persisted light/dark theme preference with **dark as the first-visit default**. Use a visible, accessible toggle switch in the shared header. Apply the preference before paint and avoid hydration flash.
5. Define a small set of page templates: directory/home, category/leaderboard, entity detail, and utility flow (calculator). Use these templates to normalize existing routes.
6. Document the calculator's data and result contract before replacing UI: source and `asOf` for published price/free-tier facts; unknown values remain null; custom user-entered prices are clearly labeled as user inputs.

**Exit gate:**

- Typography, header height, content width, gutters, section spacing, card spacing, and focus behavior follow one documented scale on every key template.
- Home, category, leaderboard, entity, and calculator flows are reviewed at 360px and 1280px in both themes; no broken layout at 200% zoom.
- Theme preference works on first visit, on reload, with keyboard and screen readers, and under `prefers-reduced-motion`; no flash or hydration warning.
- Contrast, focus, and text-size checks pass WCAG 2.2 AA; core content remains legible without relying on color.
- The calculator's result definitions and source/null policy are approved before its implementation begins.

### Phase 1 — Useful discovery and replacement planning

**Outcome:** a first-time visitor can find an option, judge whether its free tier fits, and leave with a useful next step—without a login.

**Work:**

1. Start with a carefully curated set (at least the current 24-entity spec minimum). Each published fact has a source URL, `asOf`/verification date, and explicit nulls for unknowns. Do not manufacture daily movement before snapshots exist.
2. Make browse-by-category, search, leaderboard/list filters, and entity detail form one journey. In compact leaderboard tables, put the category badge directly after the model title rather than adding a separate category column. Keep visible columns focused on rank, model, Free Score, and provider; leave movement out of the table. Add timestamps and explain score/history on detail pages.
3. Replace the current checkbox-only calculator with the flow in §4. The primary result is a set of verified, constraint-aware matches and potential savings—not just an annualized sum.
4. Keep saved selections local and the result shareable by URL. Do not gate results behind newsletter signup or accounts.
5. Add clear no-match, custom-price, incomplete-data, and no-selection states. Every “find alternatives” action should lead to relevant alternatives, not a generic leaderboard.

**Exit gate:**

- A new visitor can complete a representative replacement task on mobile with keyboard-only navigation.
- Every recommended alternative is an entity in the catalog, with a direct explanation of fit/trade-off and visible evidence dates/sources.
- Unknown price, rights, watermark, limits, or replacement fit is never silently interpreted as zero, “no,” or fully replaceable.
- The user can correct prices, exclude a weak match, and share/reopen a stack without an account.
- Measure calculator start → result → model click, no-match rate, and completion time; use these baselines to refine the next iteration. Keep the existing 35% completion target as a hypothesis, not a launch blocker.

### Phase 2 — Freshness, score integrity, and scale

**Outcome:** useful discovery remains current and explainable as the catalog grows.

**Work:**

1. Implement adapters for the documented data sources with bounded retry, source caching, Zod validation, and whole-batch rejection on schema mismatch.
2. Upsert observations idempotently; compute the versioned score and ranks; append an atomic daily snapshot at 12:00 UTC. A failed run leaves the prior published snapshot live.
3. Add trend windows, “new”/“changed” signals, and rank attribution only where enough snapshot history and provenance exist.
4. Expand to the planned 100 entity pages, category hubs, alternatives, search/filter coverage, and thin admin workflows. Unpublished/incomplete entities do not appear as ranked pages.
5. Add operational checks for source freshness, anomalous score/rank movement, snapshot completeness, and output stability on rerun.

**Exit gate:** satisfy the technical/data acceptance criteria in `09-build-spec.md` §15 plus the consistency/theme checks in Phase 0. Do not trade provenance or prior-day availability for catalog size.

---

## 4. Calculator redesign contract

### User journey

1. **Start with current spend.** Search/select a known paid product, or add a custom subscription. Support monthly and annual billing, quantity where relevant, currency, and a user-editable price. Source-checked catalog prices show source and date; user-entered prices are marked as such.
2. **Set optional constraints.** Ask only questions that change the match: intended job/use case, commercial rights, local vs cloud, privacy/hosting, and hard limits such as watermark, credits, resolution, or context window. Allow “not sure” and “skip.”
3. **Review matches.** Rank matches by explicitly stated constraint fit and then the product's public Free Score; never create an unversioned “match score.” Separate “fits,” “fits with trade-offs,” and “no verified match.” Show the relevant free-tier facts, source, verification date, and missing facts on each result.
4. **Understand the money.** Show current spend, potentially replaceable spend, unmatched spend, and potential annual savings separately. State the assumption: potential savings apply only if the user cancels/downgrades the selected paid subscription and the free option meets their needs. If price or fit is unknown, show “not calculated” rather than treating it as free or fully replaceable.
5. **Take action.** Open the model/tool page, edit the stack, or copy/share a URL. No email gate. Keep personally entered stack data in the browser/URL only; do not transmit it to analytics.

### Data and calculation rules

- Store price as amount + currency + billing interval + source URL + `asOf`; user-entered overrides must remain distinguishable from source-verified prices.
- Each paid-product → candidate replacement mapping includes the use case, known trade-offs, evidence/source, and review date. Do not store free-alternative names as display-only strings.
- Do not assume all selected spend can be eliminated. Only count a subscription as potentially replaceable when at least one verified candidate satisfies the user's required constraints; preserve partial/unknown outcomes.
- Normalize billing periods for display/calculation only when the amount and period are known. Format with `Intl.NumberFormat`; never silently convert currencies using an invented/stale exchange rate.
- The calculator's “savings” metric is user-specific and estimated from their declared spend; never feed it into Free Score or public popularity metrics.
- Empty state invites adding a subscription or exploring categories. Error state preserves inputs. Loading does not blank the current result.

### Success measures

Track anonymous, aggregate events only: calculator started, tool selected, constraint changed, result shown, no verified match, result edited, model opened, share copied. Do not collect custom price values, stack contents, or free-form personal information in analytics. Review completion, no-match rate, result-to-model clickthrough, and user-reported usefulness together; a high completion rate alone does not prove the recommendations are good.

---

## 5. Design consistency acceptance checklist

- [ ] `15-design-system.md` is the single source for type, color, spacing, radius, page width, motion, and z-index.
- [ ] No page-specific font size below 12px; no root-size override; body and controls are at least 16px.
- [ ] Shared header, page intro, section, card, data list, and button patterns are reused across route templates.
- [ ] Theme toggle offers `dark`/`light`, defaults to dark, applies before paint, and remains local.
- [ ] All routes have meaningful light/dark states, including forms, selected filters, rank movement, errors, empty states, and charts.
- [ ] Layout and type are checked at 360px, 768px, 1280px, and 200% zoom.
- [ ] Playful copy never obscures source, date, match limitation, score methodology, or sponsor disclosure.
- [ ] No decorative game loop competes with the task of choosing a suitable free replacement.

---

## 6. Reference notes

- [SaaS Is Dead](https://saasisdead.si/) demonstrates paid-product/category discovery, visible alternative counts, newly launched browsing, a graveyard/change surface, and a distinctive editorial voice. Its satirical brand treatment and shop are not requirements for FreeRank.
- [Best of JS](https://bestofjs.org/) demonstrates “hot” and recently added collections, category/tag browsing, time-windowed rankings, daily data timestamps, and an explanation that stars measure attention rather than quality. FreeRank should reuse the clarity of dated trend views, while keeping its own multi-signal score and explicit free-tier evidence.

