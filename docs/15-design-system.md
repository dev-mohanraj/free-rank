# 15 — Design System (HeroUI Free + Tailwind v4)

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09
**Scope:** The canonical UI/UX standard for FreeRank. Covers tokens, components, accessibility, compliance, global readiness, and QA.
**Stack:** Next.js 16 App Router · Tailwind v4 · **HeroUI free/open-source components only** · Lucide icons.

> If generated code violates this document, the code is wrong. `templates/DESIGN.md` is the condensed repo version; this file wins on conflict.

---

## 1. Principles

1. **Data first, chrome second.** The score, the free-tier facts, and the source date are the interface. Decoration must earn its pixels.
2. **Expressive artwork, precise facts.** Use original line illustrations and playful copy throughout. Keep comparisons compact and factual. No gradients, glassmorphism, parallax, mascots, or purple. Borders, spacing, and type create hierarchy.
3. **One signature.** The Free Score ring + movement arrow. Everything else is quiet.
4. **Mobile is the default.** Design at 360px, then expand. The next billion users are on mid-range Android, not a MacBook.
5. **Accessible by default.** WCAG 2.2 AA is the floor, not a retrofit. Every component ships with keyboard, screen-reader, and contrast behaviour.
6. **Trust is a visual property.** Every metric shows source + `asOf`. Disclosure is above the fold. No fake urgency, no disguised ads.
7. **Fast is a feature.** < 100 KB first-load JS, LCP < 2.0 s, CLS < 0.05. A beautiful page that loads in 5 s is a bad page.
8. **Global from day one.** Logical properties, `Intl` formatting, text expansion room, RTL-ready icons, no text baked into images.

---

### Category-first editorial layouts

For the [Phase 0 redesign](./19-category-first-redesign.md), use expressive headings and numbered sections on discovery pages, then compact rows and aligned values on comparison pages. Keep the Free Score ring as the ranking signature. Category artwork is optional: use original decorative SVGs, hide them from assistive technology and retain visible text labels. Use theme tokens in both modes; never use category colors to imply score, rank or eligibility. Check the layout at 360px with artwork removed and long labels enabled.

## 2. Design tokens

Tokens are the only source of color, type, spacing, radius, and motion. **No raw hex, no arbitrary values, no `!important` overrides.**

### 2.1 Color — light theme

| Token | Value | Use |
|---|---|---|
| `bg` | `#FFFFFF` | Page background |
| `surface` | `#FFFFFF` | Cards, panels (with border) |
| `surface-2` | `#F6F7F9` | Table headers, nested blocks |
| `border` | `#E3E6EA` | Default separators |
| `border-strong` | `#C7CDD4` | Hover, focused card |
| `text` | `#0F1216` | Body and headings |
| `text-muted` | `#4A5563` | Metadata, secondary |
| `text-faint` | `#667085` | Decorative only — **never** body text |
| `accent` | `#047857` | Links, primary CTA, score |
| `accent-hover` | `#065F46` | Hover/pressed |
| `accent-soft` | `#D1FAE5` | Selected rows, subtle fills |
| `on-accent` | `#FFFFFF` | Text on `accent` |
| `warn` | `#B45309` | Stale data, limited free tier |
| `danger` | `#B91C1C` | Errors, unavailable |
| `up` | `#15803D` | Rank up |
| `down` | `#B91C1C` | Rank down |

### 2.2 Color — dark theme

| Token | Value | Use |
|---|---|---|
| `bg` | `#101B1A` | Page background |
| `surface` | `#152421` | Cards, panels |
| `surface-2` | `#1A2C28` | Table headers, nested blocks |
| `border` | `#22332F` | Default separators |
| `border-strong` | `#2C423D` | Hover, focused card |
| `text` | `#F7FAF9` | Body and headings |
| `text-muted` | `#A7B6B0` | Metadata, secondary |
| `text-faint` | `#7D8F89` | Decorative only — **never** body text |
| `accent` | `#19C98A` | Links, primary CTA, score |
| `accent-hover` | `#72F2C0` | Hover/pressed |
| `accent-soft` | `#0F3A2D` | Selected rows, subtle fills |
| `on-accent` | `#0b0d10` | Text on `accent` |
| `warn` | `#F5B759` | Stale data, limited free tier |
| `danger` | `#F26D6D` | Errors, unavailable |
| `up` | `#4ADE80` | Rank up |
| `down` | `#F87171` | Rank down |

### 2.3 Contrast rules

| Element | Minimum |
|---|---|
| Body text (< 24px) | **4.5:1** |
| Large text (≥ 24px, or ≥ 18.66px bold) | **3:1** |
| UI components, borders, icons, focus ring | **3:1** |
| Disabled text | Exempt, but still readable — don't ghost below 3:1 |

- **Mint is not a text color on white.** Use `accent` (`#047857`) for links/text on light; mint (`#6EE7B7`) is a fill/accent with `on-accent` dark text.
- **`text-faint` is decorative.** Metadata uses `text-muted`. If it's a sentence a human needs, it is not faint.
- Never signal rank or status with color alone — pair with a glyph and a label.

### 2.4 CSS pattern (Tailwind v4)

```css
@import "tailwindcss";
@import "@heroui/styles"; /* per installed HeroUI v3 setup */

:root {
  color-scheme: light;
  --bg: #ffffff;
  --surface: #ffffff;
  --text: #0f1216;
  /* …all light tokens */
}

.dark {
  color-scheme: dark;
  --bg: #0b0d10;
  --surface: #12151a;
  --text: #e6e8eb;
  /* …all dark tokens */
}

@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-text: var(--text);
  /* …map every token */
}
```

- Theme is applied by a class on `<html>` before paint (inline script) to avoid flash.
- Respect `prefers-color-scheme` on first visit; persist the user's choice.
- Set `color-scheme` so native controls and scrollbars match.

### 2.5 Typography

**Latin:** Inter (variable), subset. **Devanagari fallback:** Noto Sans Devanagari. **Fallback:** `system-ui, -apple-system, "Segoe UI", sans-serif`.

```css
font-family: Inter, "Noto Sans Devanagari", system-ui, sans-serif;
```

| Role | Size (desktop / mobile) | Weight | Line height | Use |
|---|---|---|---|---|
| Display | 48 / 40 | 600 | 1.1 | Hero number, savings |
| H1 | 32 / 28 | 600 | 1.2 | Page title |
| H2 | 24 / 22 | 600 | 1.3 | Section |
| H3 | 18 | 600 | 1.4 | Card title |
| Body | 16 | 400 | 1.6 | Default |
| Small | 14 | 400 | 1.5 | Metadata |
| Micro | 12 | 500 | 1.4 | Labels, badges |

- Max **two weights** per view: 400 + 600.
- Body never below **16px**; micro never below **12px**.
- Reading width **60–75ch** for prose; tables may exceed.
- Numeric columns: `font-variant-numeric: tabular-nums`.
- Sentence case for headings, buttons, labels. No ALL CAPS except micro labels with `tracking-wide`.
- Avoid italics for long text; no justified text.

### 2.6 Spacing, radius, elevation

- **Base unit: 4px.** Steps: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- No arbitrary values (`p-[13px]`).
- **Radius:** `sm 8px` (badges, inputs), `md 12px` (cards), `lg 16px` (modals/sheets). No pills except tags.
- **Elevation:** borders + surface steps. No box shadows for hierarchy. A single soft shadow is allowed for overlays (modal/drawer) only.
- Section padding: 24px mobile / 48px desktop.
- Card padding: 16px mobile / 20px desktop.
- Grid gap: 12px mobile / 16px desktop.

### 2.7 Motion

| Token | Value |
|---|---|
| `motion-micro` | 120ms |
| `motion-default` | 200ms |
| `motion-sheet` | 300ms |
| `ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |

- Animate only `transform` and `opacity`.
- No parallax, scroll-jacking, autoplay, or looping shimmer.
- `prefers-reduced-motion: reduce` → disable non-essential motion; keep instant state changes.
- No animation may delay reading or block interaction.

### 2.8 Z-index scale

| Layer | Value |
|---|---|
| Base | 0 |
| Sticky header | 20 |
| Dropdown / popover | 40 |
| Drawer / modal backdrop | 60 |
| Modal / dialog | 70 |
| Toast | 80 |
| Dev toolbar (mock only) | 90 |

Never invent z-index values; use the scale.

---

## 3. Layout & responsive

| Breakpoint | Width | Layout |
|---|---|---|
| `xs` | 360 | 1 column; bottom nav; sticky CTA |
| `sm` | 640 | 1 column; cards replace tables |
| `md` | 768 | 2-column card grid |
| `lg` | 1024 | Sidebar filters + content |
| `xl` | 1280 | Max content 1200px |
| `2xl` | 1536 | Same max width, more whitespace |

- Content max width: **1200px**; gutters 16/24/32.
- Prose max width: **68ch**.
- Sticky header: 56px mobile / 64px desktop.
- Bottom nav (mobile): Home, Categories, Leaderboard, Search.
- Sticky CTA respects `env(safe-area-inset-bottom)`.
- Primary tables become cards below **768px**; never horizontal-scroll core data.
- Secondary tables may scroll, but must have a visible scroll affordance and keyboard access.
- Use **logical properties**: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*` — never `left`/`right` for layout.
- No layout may require a legend to understand.

---

## 4. Component system

### 4.1 Source of truth

| Component | Base | Notes |
|---|---|---|
| Button, Input, Select, Combobox, Checkbox, Radio, Switch, Tabs, Modal, Drawer, Tooltip, Popover, Accordion, Toast | **HeroUI free** wrapped in `components/ui/` | Never import HeroUI directly in features/pages |
| Card, Badge, Table, Pagination, Breadcrumb, ScoreRing, Movement, Sparkline, EmptyState, Skeleton, FilterBar, ComparisonTable | **Custom** | Full markup control for SEO, density, and a11y |
| Charts | Custom SVG or a lightweight lib | Dynamic import only; never on first load |

**HeroUI licence rule:** free/open-source components only. No Pro templates, blocks, themes, or paid assets. If a Pro example is tempting, rebuild it from free primitives. Verify the licence of every package before shipping.

### 4.2 Required states

Every interactive component ships with: **default, hover, focus-visible, active, disabled, loading, error**.
Every data component ships with: **populated, empty, loading skeleton, error, stale**.

### 4.3 Component contracts

| Component | Accessibility contract |
|---|---|
| **Button** | Min 44×44px; visible label; icon-only needs `aria-label`; loading sets `aria-busy` and keeps width; disabled is not the only way to explain why |
| **Link** | Underline on hover/focus; descriptive text (never "click here"); external links get `rel="noopener"` + an icon + SR text |
| **Input** | Visible `<label>`; placeholder is not a label; error via `aria-describedby` + `aria-invalid`; correct `autocomplete`; ≥ 16px font |
| **Select / Combobox** | Full keyboard (arrows, Home/End, typeahead, Esc); `aria-expanded`; announced options; empty state |
| **Checkbox / Radio / Switch** | Group with `<fieldset>` + `<legend>`; label clickable; 44px target; state not color-only |
| **Tabs** | Arrow-key navigation; `role="tablist"`; `aria-controls`; panel focus management |
| **Table** | `<caption>` or `aria-label`; `<th scope>`; `aria-sort` on sortable headers; mobile cards |
| **Card** | One heading; whole-card link only when there are no nested actions; focus ring on the card |
| **Badge / Chip** | Text + color; max two words; never the only indicator |
| **Tooltip** | Hover **and** focus **and** tap; `aria-describedby`; never the only source of information |
| **Modal / Drawer** | Focus trap; Esc closes; focus returns to trigger; `aria-modal="true"`; labelled title; scroll lock |
| **Accordion** | `<button>` with `aria-expanded` + `aria-controls`; heading structure preserved |
| **Pagination** | `<nav aria-label="Pagination">`; `aria-current="page"`; disabled states; page size in URL |
| **Search dialog** | Combobox pattern; announce result count; Esc; recent queries; no focus loss |
| **ScoreRing** | `role="img"` + `aria-label="Free Score 91 out of 100"`; visible text fallback |
| **Movement** | Glyph + sign + value + period; `aria-label="Down 4 places in 7 days"`; never color-only |
| **Sparkline** | Text summary + data table fallback; no color-only meaning; reduced-motion safe |
| **FilterBar** | `<fieldset>`/`<legend>`; Apply + Reset; URL-synced; result count in `aria-live="polite"` |
| **ComparisonTable** | Caption; sticky header; "differences only" toggle; keyboard scroll; missing data is `"—"` |
| **EmptyState** | Heading + one sentence + one action; never a blank screen |
| **Skeleton** | `aria-hidden`; region gets `aria-busy="true"`; matches final layout; no shimmer under reduced motion |
| **Alert / Toast** | `role="status"` or `role="alert"`; dismissible; errors also appear inline, not toast-only |
| **Newsletter form** | Label; consent text; double opt-in; error summary; success announced |

### 4.4 Signature components

**ScoreRing**
- 64px card / 96px entity header / 32px row.
- Track `border`; fill `accent`; score 600, tabular.
- Stroke 6/4/3px by size.
- No animation by default; optional 300ms sweep on mount, disabled under reduced motion.

**Movement**
- `▲ +4` (`up`), `▼ −4` (`down`), `—` (`text-faint`).
- Always glyph + number + period. Tooltip/tap target explains "7-day change".

**Free-tier table**
- Max 8 fields; label + value rows; source link; verified date.
- Missing data is `"—"`, never `0` or "No".
- Watermark/commercial rights are text, not color-only chips.

**Comparison table**
- Max 4 entities; grouped rows (Cost, Performance, Limits, Rights, Ops, Reliability).
- Show differences first; equal rows collapsed behind "Show all specs".
- Sticky first column on mobile; caption + `scope`.

---

## 5. Data visualisation

- **Never color-only.** Pair with labels, glyphs, patterns, or values.
- Use a color-blind-safe palette; test deuteranopia/protanopia.
- Charts include a **text summary** and an accessible data table (visually hidden or expandable).
- Sparklines: no axes, but a label + first/last value + direction.
- No 3D, no dual axes, no truncated bar axes without a warning.
- Motion: no animated chart entry under reduced motion.
- Every chart states its window ("30 days, to 9 Dec 2026") and source.

---

## 6. Accessibility — WCAG 2.2 AA

### 6.1 The non-negotiables

| Requirement | Implementation |
|---|---|
| **Keyboard** | Every flow works without a mouse: search, filters, calculator, compare, newsletter, Pro (later) |
| **Focus visible** | 2px `accent` ring + 2px offset; `:focus-visible`; never `outline: none` without a replacement |
| **Focus not obscured** | Sticky header/bottom bar must not cover the focused element (WCAG 2.4.11) |
| **Target size** | 24×24px minimum (WCAG 2.5.8); design to 44×44px |
| **Dragging** | Any drag interaction has a click/keyboard alternative (WCAG 2.5.7) |
| **Contrast** | 4.5:1 text, 3:1 large text/UI |
| **Zoom / reflow** | 200% no loss; 400% no horizontal scroll for content |
| **Text spacing** | Survives increased line/letter/word spacing |
| **Forms** | Visible labels, `autocomplete`, inline errors, error summary, no redundant entry (WCAG 3.3.7) |
| **Auth** | No cognitive-test login; Google OAuth or magic link (WCAG 3.3.8) |
| **Motion** | `prefers-reduced-motion` respected |
| **Forced colors** | Usable in Windows High Contrast; use `outline-hidden`, not `outline-none` |
| **Language** | `<html lang>` correct; `lang` on foreign phrases |
| **Consistent help** | Help/contact in the same place on every page (WCAG 3.2.6) |

### 6.2 Screen-reader rules

- One `<h1>` per page; heading levels never skip.
- Landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`; skip link first.
- Tables: caption, `scope`, row headers, sort state.
- Async: `aria-live="polite"` for result counts and filters; `assertive` only for errors.
- Score/movement: text equivalents, not just SVG.
- Images: meaningful `alt`; decorative `alt=""`.
- Links: descriptive; no "read more" without context.
- Modals: title, description, focus trap, restore focus.
- No `aria-hidden` on focusable elements.

### 6.3 Manual test matrix (every release)

| Test | Tool |
|---|---|
| Keyboard only | Tab/Shift+Tab, Enter/Space, arrows, Esc |
| Screen reader | VoiceOver + Safari, NVDA + Chrome, TalkBack + Android |
| Zoom | 200% and 400% |
| Text spacing | Bookmarklet / devtools |
| Reduced motion | OS setting |
| Forced colors | Windows High Contrast |
| Contrast | axe + manual checker |
| Touch | 360px viewport, thumb reach |

Automated tools catch ~30–40%. The manual pass is the gate.

---

## 7. Compliance & global standards

### 7.1 Baseline

| Area | Standard | Design implication |
|---|---|---|
| Accessibility | **WCAG 2.2 AA**, EN 301 549, European Accessibility Act (from 28 Jun 2025), ADA, India RPwD Act 2016 | AA is the floor; publish an accessibility statement |
| Privacy | GDPR + ePrivacy, India DPDP 2023, CCPA/CPRA, LGPD | Cookie-free analytics; consent only for ads; data minimisation; deletion path |
| Consumer | EU Omnibus, India Consumer Protection Act 2019 + Dark Patterns Guidelines 2023, FTC | Transparent pricing, no fake urgency, easy cancellation |
| Advertising | FTC Endorsement Guides (16 CFR 255), ASA/CAP (UK), ASCI (India) | Clear affiliate disclosure above the fold; sponsored content labelled |
| Email | GDPR, CAN-SPAM, DPDP | Opt-in, sender identity, one-click unsubscribe |
| Payments (Pro) | GST/VAT, merchant of record, refund policy | Tax-inclusive display; clear renewal/cancel terms |

> This is a design baseline, not legal advice. Confirm obligations with counsel before monetization and before serving the EU/UK.

### 7.2 Accessibility statement (`/accessibility`)

Must include:

- Conformance target: **WCAG 2.2 AA**
- Date of last audit
- Known limitations (be honest)
- Contact: `accessibility@freerank.dev`
- Feedback process and response target (5 working days)
- Link to the methodology and this document

### 7.3 Advertising & affiliate UX

- Disclosure **above the fold** and inline: "We may earn a commission. This never changes the ranking."
- Sponsored placements labelled "Sponsored" and visually distinct; `rel="sponsored"`.
- No ad disguised as a download button or a model result.
- No ads above the fold on mobile.
- Reserve ad space to prevent CLS.
- Price shown with "checked on" date; taxes and billing period clear.

### 7.4 Dark patterns — banned

| Pattern | Example | Why |
|---|---|---|
| False urgency | "Only 2 spots left" (not true) | India CPA 2023; FTC |
| Confirm shaming | "No thanks, I like paying" | India CPA 2023 |
| Subscription trap | Easy signup, hard cancel | FTC negative-option enforcement; EU consumer rules |
| Drip pricing | Fees revealed at checkout | EU Omnibus; India CPA |
| Basket sneaking | Pre-added items | India CPA 2023 |
| Disguised ads | Ad looks like editorial | FTC; ASA |
| Forced action | Login to see public facts | Our guardrail |
| Roach motel | Cancel requires a call/email | FTC; EU |
| Fake reviews | Invented ratings/testimonials | EU Omnibus; FTC |
| Nagging | Repeated popups/notifications | UX + consent |

**Rule:** if a pattern works only because the user is confused, it is banned.

---

## 8. Content design & microcopy

**Voice:** direct, factual, calm. Slightly dry. No hype.

| Context | Do | Don't |
|---|---|---|
| Free claim | "Free tier: 3 videos/month, 720p" | "Free forever!" (unless verified) |
| Numbers | "1.2M downloads · Hugging Face · 8 Dec 2026" | "1.2M+" with no source/date |
| Error | "That email looks incomplete. Check the @ and domain." | "Invalid input." |
| Empty | "No models match these filters. Clear one to see results." | "No data." |
| Disclosure | "We may earn a commission. Rankings are never sold." | Hidden footer link |
| Stale data | "Last checked 9 Dec 2026 · may have changed" | Silent stale prices |
| Paid tier | "Pro adds filters and alerts. The directory stays free." | "Unlock the real data." |

- Sentence case. No exclamation marks in UI. No "utilize", "seamless", "revolutionary".
- Dates: `9 Dec 2026` (never `12/09/2026`).
- Times: `12:00 UTC` + local time secondary.
- Currency: `Intl.NumberFormat`; never hardcode `$`.
- Units: always with the number (`10 req/min`, `262k context`).
- Link text describes the destination.

---

## 9. Performance as design

| Metric | Budget |
|---|---|
| LCP | < 2.0 s (mobile, 4G) |
| INP | < 200 ms |
| CLS | < 0.05 |
| First-load JS | < 100 KB gzip |
| Fonts | ≤ 2 files, subset, `font-display: swap` |
| Images | AVIF/WebP, width/height set, lazy below fold |
| Third-party JS | 1 analytics tool max; ads lazy-loaded |

- Skeletons match final layout; no full-page spinners.
- Charts and heavy components: dynamic import, below the fold.
- No layout shift from ads, banners, or fonts.
- Test on a throttled mid-range Android, not just desktop.

---

## 10. Internationalisation & global readiness

- `<html lang="en" dir="ltr">`; set `dir` per locale when RTL ships.
- Logical properties only (`ms-*`, `me-*`, `ps-*`, `pe-*`); mirror directional icons.
- Allow **+30% text expansion** (German, Hindi); no fixed-width buttons.
- Use `Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.RelativeTimeFormat`.
- Currency and tax: show local currency for Pro; state the billing period and tax.
- Timezone: display `12:00 UTC` + the user's local time.
- Fonts: Inter for Latin; Noto Sans Devanagari fallback for Hindi. Never bake text into images.
- Names: allow long provider/model names; no truncation without a tooltip/title.
- Color meanings vary by culture; never rely on red/green alone.
- English first. Do not auto-translate UI strings without native review.

---

## 11. HeroUI free + Tailwind v4 rules (agent-critical)

| Wrong | Correct |
|---|---|
| Importing `@heroui/*` directly in a feature/page | Import from `components/ui/*` wrapper |
| HeroUI v2 props (`isOpen`, `onOpenChange`) | Verify the installed v3 API; paste a working snippet into context |
| Raw hex or arbitrary values | Semantic tokens only |
| `focus:outline-none` | `outline-hidden` (keeps forced-colors outline) |
| `bg-opacity-50` | `bg-black/50` |
| `flex-shrink-0` | `shrink-0` |
| `shadow-sm` as default | `shadow-xs` (v4 scale) |
| Overriding internals with `!important` | Variants + wrapper composition |
| HeroUI Pro templates/blocks | Free components only; rebuild from primitives |

**Rule:** models trained before Tailwind v4 / HeroUI v3 will hallucinate APIs. Always paste the installed version's doc snippet + one working component into context. Do not trust memory.

---

## 12. Governance

1. **Wrappers only.** `components/ui/` owns every primitive. Features never import HeroUI or raw `<button>` variants.
2. **Tokens only.** No raw hex, no arbitrary spacing, no one-off z-index.
3. **New component checklist:** anatomy, all states, keyboard, screen reader, light/dark, RTL, 360px, reduced motion, test.
4. **Visual regression:** Playwright screenshots for home, entity, hub, leaderboard, compare.
5. **Token/theme changes:** ADR + contrast check + both themes + visual diff.
6. **Dependency pinning:** exact HeroUI/Tailwind versions; read changelogs; no v2 examples.
7. **Design debt:** a component that fails a11y is a bug, not a style preference.

---

## 13. Acceptance checklist

- [ ] Body text ≥ 4.5:1; large text/UI ≥ 3:1; both themes verified
- [ ] Keyboard completes search, filters, calculator, compare, newsletter
- [ ] Focus visible on every interactive element and never obscured by sticky UI
- [ ] Targets ≥ 44×44px (24×24 minimum)
- [ ] 200% zoom no loss; 400% reflow without horizontal scroll
- [ ] Screen reader announces score, movement, table headers, errors, result counts
- [ ] Reduced motion respected; no autoplay/parallax
- [ ] Forced-colors mode usable
- [ ] No color-only meaning anywhere
- [ ] Missing data is `"—"`, never `0`
- [ ] Affiliate/sponsor disclosure above the fold
- [ ] No banned dark pattern present
- [ ] `lang`, logical properties, `Intl` dates/numbers
- [ ] Lighthouse a11y 100; axe 0 critical; no console errors
- [ ] LCP < 2.0 s, INP < 200 ms, CLS < 0.05, JS < 100 KB
- [ ] `/accessibility` statement published with contact + known limitations
