# Dependencies (>30 KB budget tracking)

Per AGENTS.md §8, no new dependency > 30 KB without an entry here.

## Added in UI refactor (shadcn/ui base)

| Package | Purpose | Approx size | Notes |
|---|---|---|---|
| `shadcn` (CLI) | Component scaffolding | dev-only | Not shipped to browser |
| `class-variance-authority` | Variant styling (cva) | ~4 KB | Component variant API |
| `clsx` | Conditional classes | ~0.5 KB | Class composition |
| `tailwind-merge` | Tailwind class deduplication | ~3 KB | Used by `cn` |
| `cn` | `clsx` + `tailwind-merge` shorthand | ~1 KB | Re-export utility |
| `lucide-react` | Icons | ~15 KB | Tree-shakable; only imported icons ship |
| `@radix-ui/react-slot` | Slot polymorphism for `asChild` | ~1 KB | Button `asChild` pattern |
| `tw-animate-css` | Animation utilities | ~3 KB | shadcn required CSS |

## Removed

| Package | Reason |
|---|---|
| `@heroui/react` + `@heroui/styles` | Runtime UI library (~3.8 MB JS + ~496 KB CSS); zero imports; replaced by copy-paste shadcn/ui |
| `framer-motion` | Declared but unused |

## Bundle impact

- Global CSS: 496 KB → 96 KB (gzip) after removing `@import "@heroui/styles"`.
- Route JS budget (≤150 KB) unaffected; all new components are server components except `Providers` (client, small).
