# DESIGN.md — FreeModelIndex

**Author:** Mohanraj Venkatachalam

> Design system context for humans **and** AI agents. Paste this into any model session that touches UI. If generated code violates this file, the code is wrong.
>
> **Canonical reference:** `docs/15-design-system.md`. This file is the condensed repo version; the canonical doc wins on conflict.

---

## 1. Principles

1. **Data first, chrome second.** The score and the free-tier facts are the interface. Decoration must earn its pixels.
2. **Dark-first brand, both themes first-class.** The product honors system preference with no flash; the light theme must pass the same contrast and QA bar.
3. **Dense but airy.** High information density with generous line-height and section spacing.
4. **One signature.** The **Free Score ring** + movement arrow. Everything else is quiet.
5. **Mobile is the default.** Design at 360px, then expand.
6. **No gradients, no glassmorphism, no purple.** Borders and spacing create hierarchy.

---

## 2. Color tokens

Define once in `app/globals.css` with Tailwind v4 `@theme`. Never hardcode hex in components.

```css
@theme {
  --color-bg:            #0B0D10;
  --color-surface:       #12151A;
  --color-surface-2:     #181C22;
  --color-border:        #232830;
  --color-border-strong: #323945;

  --color-text:          #E6E8EB;
  --color-text-muted:    #8B929C;
  --color-text-faint:    #5C636E;

  --color-accent:        #6EE7B7;  /* mint — primary action, score */
  --color-accent-soft:   #123A2E;
  --color-warn:          #F5B759;
  --color-danger:        #F26D6D;
  --color-up:            #4ADE80;
  --color-down:          #F87171;
}
```

### Usage rules

| Token | Use |
|---|---|
| `bg` | Page background |
| `surface` | Cards, panels |
| `surface-2` | Nested blocks, table headers |
| `border` | Default separators |
| `border-strong` | Focused/hover card |
| `accent` | Primary CTA, score ring, active tab |
| `warn` | "Free tier limited", stale data |
| `danger` | Errors, deprecated, unavailable |
| `up` / `down` | Rank movement only |

- Text on `accent` is `#0B0D10` (dark), never white.
- Never use accent for large backgrounds.
- Contrast: body text ≥ 4.5:1, large text ≥ 3:1.

**Light theme:** full token set in `docs/15-design-system.md` §2.1. Two rules that are easy to get wrong:
- Mint `#6EE7B7` is **not** a text color on white. Use `accent #047857` for links/text; mint is a fill with dark text.
- `text-faint` is decorative only. Metadata uses `text-muted`. Never put a sentence a human needs in `text-faint`.

---

## 3. Typography

**Font:** Inter (variable), subset Latin. Fallback: system-ui.

| Role | Size | Weight | Line height | Usage |
|---|---|---|---|---|
| Display | 48 / 40 mobile | 600 | 1.1 | Hero number, savings |
| H1 | 32 / 28 | 600 | 1.2 | Page title |
| H2 | 24 | 600 | 1.3 | Section |
| H3 | 18 | 600 | 1.4 | Card title |
| Body | 16 | 400 | 1.6 | Default |
| Small | 14 | 400 | 1.5 | Metadata |
| Micro | 12 | 500 | 1.4 | Labels, badges |

- Max 2 weights per view (400 + 600).
- Numbers in tables: `tabular-nums`.
- Score: 600, tabular, accent.
- No text below 12px. No ALL CAPS beyond micro labels with `tracking-wide`.

---

## 4. Spacing, radius, borders

- **Base unit: 4px.** Allowed steps: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Never use arbitrary values like `p-[13px]`.
- **Radius:** `sm 8px` (badges, inputs), `md 12px` (cards), `lg 16px` (modals, sheets). No pill shapes except tags.
- **Borders:** 1px `border`; hover → `border-strong`. No box shadows for elevation — use borders + surface steps.
- Section padding: 24px mobile, 48px desktop.
- Card padding: 16px mobile, 20px desktop.
- Grid gap: 12px mobile, 16px desktop.

---

## 5. Components

### 5.1 Source of truth

| Component | Source | Notes |
|---|---|---|
| Button, Input, Select, Tabs, Modal, Drawer, Tooltip, Switch | **HeroUI free** wrapped in `components/ui/` | Never import HeroUI directly in features/pages |
| Card, Badge, Table, ScoreRing, Movement, EmptyState, Skeleton | **Custom** (`components/ui/`) | Full markup control for SEO/density |
| Charts | Custom SVG or lightweight lib | Dynamic import only |

### 5.2 Required variants

Every interactive component ships with: default, hover, focus-visible, active, disabled, loading, error.

Every data component ships with: populated, empty, loading skeleton, error.

### 5.3 ScoreRing

- 64px (card), 96px (entity header), 32px (table row).
- Track: `border`; fill: `accent`; text: score 0–100, 600.
- Stroke 6px / 4px / 3px by size.
- Animation: none by default; optional 300ms sweep on mount, respects `prefers-reduced-motion`.

### 5.4 Movement indicator

- ▲ `up` + value, ▼ `down` + value, — `text-faint` for no change.
- Always pair color with a glyph (never color alone).
- Tooltip/tap target explains the period ("7-day change").

### 5.5 Tables

- Plain `<table>` + Tailwind, server-rendered.
- Sticky header on scroll.
- Row hover: `surface-2`.
- Mobile: convert to cards below 640px — never horizontal scroll for primary data.
- Numeric columns right-aligned, tabular.

---

## 6. Layout & breakpoints

| Name | Width | Layout |
|---|---|---|
| xs | 360 | 1 column, bottom nav, sticky CTA |
| sm | 640 | 1 column, cards replace tables |
| md | 768 | 2-column card grid |
| lg | 1024 | Sidebar filters + content |
| xl | 1280 | Max content width 1200px |
| 2xl | 1536 | Same max width, more whitespace |

- Content max width: **1200px**, gutters 16/24/32.
- Sticky header 56px mobile, 64px desktop.
- Bottom tab bar on mobile (Home, Categories, Leaderboard, Search).
- Sticky bottom CTA above safe area: `padding-bottom: env(safe-area-inset-bottom)`.

---

## 7. Motion

- Duration: 120ms (micro), 200ms (default), 300ms (sheets).
- Easing: `cubic-bezier(0.2, 0, 0, 1)`.
- Animate only `transform` and `opacity`.
- No parallax, no scroll-jacking, no autoplay.
- Respect `prefers-reduced-motion: reduce` — disable all non-essential motion.

---

## 8. Iconography

- One set only: Lucide (tree-shaken), 16/20/24px, stroke 1.75.
- Icons never replace labels for primary actions.
- Icon-only buttons require `aria-label`.

---

## 9. Accessibility

- **WCAG 2.2 AA minimum.** Compliance mapping: `docs/15-design-system.md` §7 (EAA/EN 301 549, ADA, RPwD, DPDP, FTC/ASCI).
- Visible focus ring: 2px `accent`, 2px offset; never obscured by sticky UI.
- Touch targets ≥ 44×44px (24×24 WCAG minimum).
- Inputs `font-size ≥ 16px` (prevents iOS zoom).
- Every tooltip has a tap equivalent.
- Tables have `<caption>` or `aria-label` + `scope`.
- Charts have a text summary and data-table fallback.
- No information conveyed by color alone.
- Keyboard: all flows completable without a mouse.
- 200% zoom no loss; 400% reflow without horizontal scroll.
- `prefers-reduced-motion` respected; forced-colors mode usable.
- Publish `/accessibility` with conformance, date, known limitations, and contact.

---

## 10. Do / Don't

| ✅ Do | ❌ Don't |
|---|---|
| Use `bg-surface` + `border-border` | Use shadows or gradients for depth |
| One accent CTA per view | Three competing primary buttons |
| 16px body, 1.6 line-height | 13px body to "fit more" |
| Cards on mobile, table on desktop | Horizontal scroll for core data |
| Glyph + color for movement | Color-only rank change |
| `tabular-nums` for scores | Proportional digits in tables |
| Skeleton that matches layout | Spinner on a full page |
| Empty state with next action | Blank screen |

---

## 11. Tailwind v4 + HeroUI v3 notes (agent-critical)

Models trained before these releases will produce wrong code. Enforce:

| Wrong (v3-era) | Correct (v4) |
|---|---|
| `shadow-sm` for default shadow | `shadow-xs` (v4 renamed the scale) |
| `focus:outline-none` | `outline-hidden` (keeps forced-colors outline) |
| `bg-opacity-50` | `bg-black/50` |
| `flex-shrink-0` | `shrink-0` |
| Arbitrary hex colors | Theme tokens |
| HeroUI v2 `isOpen` / `onOpenChange` | HeroUI v3 API — check installed docs |
| `@heroui/theme` Tailwind plugin | `@heroui/styles` + Tailwind v4 `@theme` |

**Rule:** when generating UI, paste the relevant HeroUI v3 doc snippet + one working component into context. Do not rely on model memory for these libraries.

---

## 12. Content density rules

| Surface | Rule |
|---|---|
| Entity header | Name, provider, score, rank, movement, one CTA — nothing else above the fold |
| Free-tier block | Max 8 fields, label + value rows, source link |
| Table | Max 7 columns desktop, 4 mobile |
| Card | Max 1 title, 1 metric row, 1 badge, 1 action |
| Empty state | 1 sentence + 1 action |

If a screen needs a legend to be understood, redesign the screen.

---

## 13. Brand assets

- Wordmark: "FreeModelIndex" set in Inter 600, `text` color, `Index` optionally in `accent`.
- Favicon: score ring glyph, 32px and 180px.
- OG image: dark `bg`, score ring, rank, one number, wordmark bottom-left.
- No mascots, no illustrations in v1.
