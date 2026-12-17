# 19 — Category-first FreeRank redesign

**Phase 0 · Required before the next milestone · Implementation in progress · See [roadmap](20-refactor-roadmap.md)**

This document governs the redesign sequence and page hierarchy where older proposals differ. Keep the [design system](./15-design-system.md), [mock-first contract](./10-msw-mock-first.md) and [guardrails](./04-guardrails.md). No database migration, live ingestion, account system or new monetization work is required.

## Start with the task

A visitor who needs to make a video should be able to open Video, distinguish a hosted tool from a downloadable model, check limits and commercial rights, and compare alternatives without knowing a product name or signing in.

Keep **FreeRank** as the brand. **The State of Free AI** is the editorial heading, not a survey or a claim of live coverage. Review the heading and illustration style on mobile and desktop before applying them across all routes.

## Taxonomy and evidence

| Dimension | Question | Phase 0 rule |
|---|---|---|
| Category | What do I want to do? | Start with Coding (`developer`), Video, Image, Agents and Text. Keep existing slugs. Add Text only with reviewed membership. |
| Kind | What am I choosing? | Model or tool, based on explicit fixture data, not inferred from hosting or name. |
| Access | How can I use it? | Filter separately by hosting, free allowance and commercial rights. Unknown is not unrestricted. |

Keep one canonical entity and primary category. Validate optional additional category IDs against the same fixture catalog. Count distinct published IDs per category and independently across the directory. Never sum category counts for a global total. Reject invalid references and duplicate memberships in contract tests.

Review Audio, Music, Research, Documents, Data and 3D next. Treat local execution, API access and multimodal support as cross-category filters. Do not publish empty destinations or invent inventory to fill a grid.

## Page contracts

| Surface | Primary interaction | Expected result |
|---|---|---|
| Shared navigation | Choose Categories | Open `/categories`, not a preselected Developer page. Keep Rankings, Compare, Calculator and Changes reachable on mobile. |
| `/` | Browse by task or search | Lead with the category index and working search. Follow with rankings, paid replacements, dated changes and savings when supported. Remove the arbitrary eight-item cutoff as the discovery path. |
| `/categories` | Scan all populated categories | Show task descriptions, distinct counts and ordinary links to category pages. |
| `/categories/[slug]` | Filter by kind and access | Show matching entries, clear filters and a link to compare. Keep the category in the URL. |
| `/leaderboard` | Search, sort and filter | Preserve query state on reload and Back. Distinguish Free Score from list position. Hide movement without comparable snapshots. |
| `/models/[slug]` | Check eligibility | Preserve existing URLs for both kinds. Show model requirements or tool allowances as applicable, with evidence and alternatives. |
| `/compare` | Compare like-for-like | Align limits, rights, hosting and evidence dates. Distinguish missing evidence from zero allowance. |
| `/calculator` | Evaluate a replacement | Explain constraints and estimated savings; do not assume every subscription can be canceled. |
| `/changes` | Inspect a change | Show dated before/after evidence and link to the affected entry. Label mock examples clearly. |

## Delivery and exit checks

1. **Foundation:** review the visual direction, then update Zod schemas, fixtures and repository contracts together. Test overlapping categories, unpublished entries and missing sources.
2. **Discovery:** build the shared shell, homepage, category index and category pages. Test browsing from home to a detail page with JavaScript disabled.
3. **Decision:** align rankings, details, comparison, calculator and changes. Test a filtered URL, Back navigation, an unknown slug returning 404 and a no-match search with reset.
4. **Release gate:** run the repository checks in [AGENTS.md](../AGENTS.md). Verify empty, slow and error scenarios, keyboard access, both themes, mobile layout, raw HTML, canonical URLs, metadata, JSON-LD and bundle/Lighthouse budgets. Record failures and unverified checks before advancing.

Deliver in small reviewable slices. Do not mark any slice complete from a mockup alone. Keep primary content server-rendered, omit unsourced metrics and never present the planned 12:00 UTC refresh as proof of a completed update.
