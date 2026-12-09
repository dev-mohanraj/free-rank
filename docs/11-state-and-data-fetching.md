# 11 — State & Data Fetching

**Status:** Decision record · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09

**Question:** Do we need TanStack Query (React Query), SWR, Zustand, or similar?

**Decision:** **No client data-cache library in Phases 0–2.** Use Server Components + ISR + URL state + Server Actions. Revisit at Phase 5 with explicit triggers.

---

## 1. Why not React Query

| Reason | Detail |
|---|---|
| **It solves a problem we don't have** | React Query caches *client-side* server state. Our pages are SSG/ISR — the server already sends HTML with data. There is nothing to refetch on mount. |
| **Next.js already caches** | `fetch` dedup, full-route cache, `revalidateTag`, CDN. Adding React Query creates a **second cache** with its own staleness rules. Two caches = stale bugs. |
| **Bundle budget** | TanStack Query ≈ 13–14 KB gzip + devtools. Our first-load budget is 100 KB. That's 14% for a feature we don't use. |
| **Few client endpoints** | Search is a preloaded index (Fuse.js). Calculator is local math. Click logging is fire-and-forget. That's not a cache problem. |
| **React 19 covers mutations** | Server Actions + `useActionState` + `useOptimistic` handle forms and optimistic UI with **zero** extra KB. |
| **RSC hydration complexity** | React Query in App Router needs a provider, dehydrated state, and careful boundary placement — real complexity for no gain. |

**Rule:** don't add a client cache until you can name three screens that need it.

---

## 2. State taxonomy

| State type | Example | Where it lives | Tool |
|---|---|---|---|
| **Server data** | Entity list, scores, leaderboard | Server | RSC + ISR + cache tags |
| **URL state** | `?category=video&sort=score&page=2` | URL | `searchParams` |
| **Local UI** | Modal open, mobile menu, tab | Component | `useState` |
| **Global UI** | Theme, command palette | React tree | Context |
| **Form state** | Calculator inputs, admin edit | Form | native + Zod / Server Action |
| **Persistent client** | Saved stack, dismissed banner | Browser | `localStorage` (Phase 5) |
| **Ephemeral server** | Click event, analytics | Network | `fetch` / `sendBeacon` |

Nothing in Phases 0–2 needs a global store.

---

## 3. What we use instead

### 3.1 Reads — Server Components

```tsx
// app/(directory)/leaderboard/page.tsx
import { repo } from "@/lib/data";
import { TAGS } from "@/lib/cache-tags";

export const revalidate = 3600;

export default async function LeaderboardPage() {
  const rows = await repo.leaderboard(100); // tagged in queries.ts
  return <LeaderboardTable rows={rows} />;
}
```

Cache invalidation is explicit:

```ts
revalidateTag(TAGS.leaderboard);
```

### 3.2 Filters — URL state

```tsx
// client leaf
const params = useSearchParams();
const router = useRouter();

function setFilter(key: string, value: string) {
  const next = new URLSearchParams(params);
  value ? next.set(key, value) : next.delete(key);
  router.replace(`?${next.toString()}`, { scroll: false });
}
```

Benefits: shareable, back-button works, server can read the same params, no client cache.

### 3.3 Search — preloaded index

```ts
// build-time / server-provided
const index = entities.map((e) => ({ slug: e.slug, name: e.name, provider: e.provider }));
```

- Fuse.js over < 2,000 items is instant (< 10 ms).
- No network request, no loading state, works offline after first load.
- Above 2,000 items → move to Postgres FTS behind a route + debounce.

### 3.4 Mutations — Server Actions

```ts
// app/admin/entities/[id]/actions.ts
"use server";

export async function updateFacts(id: string, input: unknown) {
  const data = factsSchema.parse(input);
  await db.update(freeTierFacts).set(data).where(eq(freeTierFacts.entityId, id));
  revalidateTag(TAGS.model(data.slug));
  return { ok: true };
}
```

Client:

```tsx
const [state, action, pending] = useActionState(updateFacts, null);
```

No mutation cache, no invalidation library, no provider.

### 3.5 Optimistic UI (later)

```tsx
const [optimistic, addOptimistic] = useOptimistic(votes, (s, id) => [...s, id]);
```

Built into React 19. This is the main reason people reach for React Query — and we don't need the library.

### 3.6 Click beacon

```ts
navigator.sendBeacon("/api/events", JSON.stringify(payload));
```

Fire-and-forget. No cache, no retry, no state.

---

## 4. When to add React Query (triggers)

Add it only when **two or more** are true:

- [ ] Three or more screens fetch the same client-side endpoint and duplicate requests show in the network tab
- [ ] You need optimistic updates across **multiple** pages (not one button)
- [ ] Infinite scroll with cache restoration on back-navigation
- [ ] Background polling or live dashboards
- [ ] Offline mutation queue
- [ ] A mobile app shares the API layer

**Earliest realistic phase: 5** (saved stacks, votes, alerts). Even then, SWR may be enough.

If added: wrap it in `lib/query/` so features never import the library directly — same rule as HeroUI.

---

## 5. Alternatives compared

| Option | Size (gzip) | Solves | Verdict |
|---|---|---|---|
| **TanStack Query** | ~13 KB | Client cache, mutations, devtools | Phase 5, if triggered |
| **SWR** | ~4 KB | Stale-while-revalidate | Fallback if only cache is needed |
| **Zustand** | ~1 KB | Global client UI state | Only if Context gets messy |
| **Jotai** | ~3 KB | Atomic state | No |
| **Redux Toolkit** | ~12 KB | Large app state machines | No |
| **URL + RSC + Server Actions** | **0 KB** | Everything in Phase 0–2 | ✅ **Use this** |

---

## 6. MSW compatibility

MSW intercepts `fetch`/XHR regardless of who calls it. Plain `fetch`, Server Actions' client calls, and `sendBeacon` all work. No data library is required for mocking.

The mock layer (`10-msw-mock-first.md`) is unaffected by this decision.

---

## 7. Bundle impact

| Choice | First-load JS |
|---|---|
| RSC + URL state + Server Actions | 0 KB |
| + React Query | +13–14 KB |
| + Devtools (dev only) | 0 KB prod |
| + Zustand | +1 KB |

At a 100 KB budget, "no library" is the difference between a fast site and a budget exception.

---

## 8. ADR

```
ADR 0002 — No client data-cache library in Phase 0–2

Context:  Server-rendered directory, SSG/ISR, few client interactions.
Decision: No TanStack Query/SWR. Use RSC, URL state, Server Actions,
          useOptimistic. Revisit at Phase 5 with triggers in §4.
Consequences:
  + Smaller bundle, one cache (CDN/ISR), simpler mental model.
  + MSW and tests stay simple.
  - If client-heavy features arrive suddenly, we add a library later.
  - Filters must be URL-driven (discipline required).
```
