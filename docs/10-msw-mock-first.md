# 10 — Mock-First Development (MSW)

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09
**Goal:** `pnpm dev:mock` starts the app on a clean machine — no `.env`, no Neon, no API keys — and every page renders with realistic data.

---

## 1. The critical constraint (read this first)

**MSW alone will not make this app run without a backend.**

Next.js App Router renders pages on the **server**. Server Components read data in Node, not in the browser. MSW's browser worker only intercepts `fetch`/XHR **in the browser** — it never sees a Server Component's database query.

So "no backend" needs **two layers**:

| Layer | Problem | Solution |
|---|---|---|
| **Server data** (RSC, `generateStaticParams`, sitemap) | Would hit Postgres | **Repository switch**: `DATA_MODE=mock` reads JSON fixtures |
| **Client network** (search, calculator, click beacon) | Would hit API routes | **MSW browser worker** intercepts and returns fixtures |
| **Tests** (Vitest, Playwright) | Need a DB | **MSW node** + fixtures |

If you only add MSW, the homepage will crash on `DATABASE_URL` before the worker ever starts. The repository switch is mandatory; MSW is the second half.

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Browser                                                │
│  ├── React UI                                           │
│  ├── client fetch ──► MSW worker ──► fixtures           │
│  └── RSC payload ◄── Next server                        │
│                         │                               │
│                         ├── DATA_MODE=db   ──► Neon      │
│                         └── DATA_MODE=mock ──► JSON      │
└─────────────────────────────────────────────────────────┘
```

Three rules:

1. **No component imports the DB directly.** Everything goes through `repo`.
2. **No component imports `mocks/`.** The switch lives in `lib/data/index.ts`.
3. **Fixtures are the single source of truth** for both mock mode and DB seeding.

---

## 3. Environment & scripts

`.env.local` (optional — mock mode works without it):

```bash
DATA_MODE="mock"
NEXT_PUBLIC_MSW_ENABLED="true"
```

`package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "dev:mock": "DATA_MODE=mock NEXT_PUBLIC_MSW_ENABLED=true next dev",
    "build:mock": "DATA_MODE=mock NEXT_PUBLIC_MSW_ENABLED=true next build",
    "start:mock": "DATA_MODE=mock NEXT_PUBLIC_MSW_ENABLED=true next start",
    "test": "vitest run",
    "test:e2e": "playwright test"
  }
}
```

> `NEXT_PUBLIC_*` is inlined at **build** time, so `build:mock` must set it too. On Windows, prefix with `cross-env`.

Add `msw` as a dev dependency and generate the worker:

```bash
pnpm add -D msw
npx msw init public/ --save
```

This creates `public/mockServiceWorker.js` and adds `msw.workerDirectory` to `package.json`.

---

## 4. File layout

```
apps/web/
├── data/
│   └── seed/
│       ├── categories.json
│       ├── entities.json
│       ├── metrics.json
│       └── offers.json
├── mocks/
│   ├── browser.ts          # setupWorker
│   ├── node.ts             # setupServer (tests)
│   ├── handlers.ts         # http.* handlers
│   ├── scenario.ts         # default | empty | error | slow
│   ├── fixtures.ts         # typed re-exports of data/seed
│   ├── contract.test.ts    # fixtures vs Zod
│   └── components/
│       ├── mock-provider.tsx
│       └── mock-toolbar.tsx
├── lib/
│   └── data/
│       ├── index.ts        # repo = mock | db
│       ├── db-repository.ts
│       └── mock-repository.ts
└── public/
    └── mockServiceWorker.js
```

---

## 5. Server data layer

### 5.1 Interface

```ts
// features/models/repository.ts
import type { Category, Entity, LeaderboardRow } from "./schema";

export interface ModelRepository {
  listCategories(): Promise<Category[]>;
  listPublished(): Promise<Entity[]>;
  getBySlug(slug: string): Promise<Entity | null>;
  leaderboard(limit?: number): Promise<LeaderboardRow[]>;
  alternativesFor(paidTool: string): Promise<Entity[]>;
}
```

### 5.2 Switch

```ts
// lib/data/index.ts
import { env } from "@/lib/env";
import { dbRepository } from "./db-repository";
import { mockRepository } from "./mock-repository";
import type { ModelRepository } from "@/features/models/repository";

export const repo: ModelRepository =
  env.DATA_MODE === "mock" ? mockRepository : dbRepository;
```

Server Components import `repo`, never `db`:

```tsx
// app/(directory)/models/[slug]/page.tsx
import { repo } from "@/lib/data";
import { notFound } from "next/navigation";

export default async function ModelPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const model = await repo.getBySlug(slug);
  if (!model) notFound();
  return <ModelView model={model} />;
}
```

### 5.3 Mock repository

```ts
// lib/data/mock-repository.ts
import categories from "@/data/seed/categories.json";
import entities from "@/data/seed/entities.json";
import metrics from "@/data/seed/metrics.json";
import type { ModelRepository } from "@/features/models/repository";
import { entitySchema, type Entity } from "@/features/models/schema";

const parsed: Entity[] = entities.map((e) => entitySchema.parse(e));

export const mockRepository: ModelRepository = {
  async listCategories() { return categories; },
  async listPublished() { return parsed.filter((e) => e.status === "published"); },
  async getBySlug(slug) { return parsed.find((e) => e.slug === slug) ?? null; },
  async leaderboard(limit = 50) {
    return parsed
      .filter((e) => e.status === "published")
      .sort((a, b) => Number(b.score) - Number(a.score))
      .slice(0, limit)
      .map((e) => ({ ...e, movement: 0 }));
  },
  async alternativesFor(paidTool) {
    return parsed.filter((e) => e.replaces?.includes(paidTool));
  },
};
```

### 5.4 DB repository

Thin wrapper over `features/*/queries.ts`. Lazy-create the pool so mock mode never opens a connection:

```ts
// db/client.ts
let _db: ReturnType<typeof drizzle> | null = null;
export function getDb() {
  if (!_db) {
    const pool = new Pool({ connectionString: env.DATABASE_URL });
    _db = drizzle(pool, { schema });
  }
  return _db;
}
```

`db-repository.ts` calls `getDb()` only inside methods.

---

## 6. Fixtures (single source of truth)

`data/seed/*.json` is used by **both**:

- `pnpm db:seed` → inserts into Neon
- `mock-repository.ts` → reads directly

**Minimum dataset:** 24 entities (6 per category × 4), 4 categories, 7 days of metrics, 6 offers.

Each entity fixture must pass `entitySchema`:

```json
{
  "slug": "qwen3-coder-30b",
  "name": "Qwen3-Coder 30B",
  "type": "model",
  "category": "developer",
  "provider": "Qwen",
  "hosting": "downloadable",
  "license": "Apache-2.0",
  "commercialUse": true,
  "params": "30.5B total / 3.3B active",
  "contextWindow": 262144,
  "score": 91.4,
  "rank": 1,
  "status": "published",
  "replaces": ["cursor", "copilot"]
}
```

**Rule:** if a field exists in the DB schema, it must exist in the fixture. No `undefined` UI branches.

---

## 7. MSW handlers (client layer)

```ts
// mocks/handlers.ts
import { http, HttpResponse, delay } from "msw";
import { getScenario } from "./scenario";
import entities from "@/data/seed/entities.json";

export const handlers = [
  http.get("/api/search", async ({ request }) => {
    const scenario = getScenario();
    if (scenario === "error") return new HttpResponse(null, { status: 500 });
    await delay(scenario === "slow" ? 2000 : 120);

    const q = new URL(request.url).searchParams.get("q")?.toLowerCase() ?? "";
    const results = q
      ? entities
          .filter((e) => e.name.toLowerCase().includes(q) || e.provider.toLowerCase().includes(q))
          .slice(0, 8)
      : [];
    return HttpResponse.json({ results });
  }),

  http.post("/api/calculator", async ({ request }) => {
    const body = await request.json() as { tools: string[] };
    await delay(200);
    const matches = entities.filter((e) =>
      e.replaces?.some((r) => body.tools.includes(r))
    );
    return HttpResponse.json({ matches, annualSavings: matches.length * 240 });
  }),

  http.post("/api/events", () => HttpResponse.json({ ok: true })),
];
```

Handlers must return **the same shape as the real route**. Contract tests enforce this.

---

## 8. Browser worker

```ts
// mocks/browser.ts
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);
```

### Provider with readiness gate

Without a gate, the first client fetch fires before the worker is active and escapes to the network.

```tsx
// mocks/components/mock-provider.tsx
"use client";

import { useEffect, useState } from "react";

const enabled = process.env.NEXT_PUBLIC_MSW_ENABLED === "true";

export function MockProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(!enabled);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;

    import("@/mocks/browser").then(async ({ worker }) => {
      await worker.start({
        onUnhandledRequest: "bypass",
        serviceWorker: { url: "/mockServiceWorker.js" },
      });
      if (alive) setReady(true);
    });

    return () => { alive = false; };
  }, []);

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-text-muted">
        Preparing mock data…
      </div>
    );
  }

  return <>{children}</>;
}
```

Mount it in the root layout:

```tsx
// app/layout.tsx
import { MockProvider } from "@/mocks/components/mock-provider";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <MockProvider>{children}</MockProvider>
      </body>
    </html>
  );
}
```

The provider renders the same fallback on the server (because `ready` starts `false`), so no hydration mismatch.

---

## 9. Scenarios

Support four states so empty/error/loading UI gets exercised locally:

| Scenario | Trigger | Behavior |
|---|---|---|
| `default` | no param | Normal data |
| `empty` | `?scenario=empty` | `[]` responses, empty states |
| `error` | `?scenario=error` | 500s, error boundaries |
| `slow` | `?scenario=slow` | 2 s delay, skeletons |

```ts
// mocks/scenario.ts
let current = "default";

export function getScenario() {
  if (typeof window !== "undefined") {
    const q = new URLSearchParams(window.location.search).get("scenario");
    if (q) current = q;
  }
  return current;
}

export function setScenario(next: string) {
  current = next;
}
```

### Dev toolbar (dev only)

Small fixed panel, bottom-right: four buttons (Default / Empty / Error / Slow) that call `setScenario` and `location.reload()`. Render it only when `NEXT_PUBLIC_MSW_ENABLED === "true"`.

---

## 10. Contract safety

The mocks are only useful if they match reality.

```ts
// mocks/contract.test.ts
import { describe, expect, test } from "vitest";
import { entitySchema } from "@/features/models/schema";
import entities from "@/data/seed/entities.json";

describe("mock fixtures", () => {
  test("every entity matches the schema", () => {
    for (const e of entities) entitySchema.parse(e);
  });

  test("covers all categories", () => {
    const cats = new Set(entities.map((e) => e.category));
    expect(cats.size).toBe(4);
  });

  test("has at least 24 entities", () => {
    expect(entities.length).toBeGreaterThanOrEqual(24);
  });
});
```

Add one test per handler:

```ts
test("search returns at most 8 results", async () => {
  const res = await fetch("/api/search?q=ai");
  const json = await res.json();
  expect(json.results.length).toBeLessThanOrEqual(8);
});
```

---

## 11. Production safety

Mock mode must be impossible to ship accidentally.

```ts
// lib/env.ts
const dataMode = z.enum(["db", "mock"]).default("db").parse(process.env.DATA_MODE);

if (
  process.env.NODE_ENV === "production" &&
  dataMode === "mock" &&
  process.env.ALLOW_MOCK_DEMO !== "true"
) {
  throw new Error("DATA_MODE=mock is not allowed in production");
}
```

Rules:

- `NEXT_PUBLIC_MSW_ENABLED` must be `false`/absent in the production build.
- `ALLOW_MOCK_DEMO=true` only on Vercel **preview** deployments, never production.
- CI asserts the production build does not contain `mockServiceWorker` registration:
  ```bash
  ! grep -r "mockServiceWorker.js" .next/static
  ```

---

## 12. Testing strategy

| Suite | Setup | Needs DB? |
|---|---|---|
| Unit | Vitest + `mocks/node.ts` | No |
| Contract | Fixtures vs Zod | No |
| E2E | Playwright against `pnpm dev:mock` | No |
| Lighthouse | `build:mock` + `start:mock` | No |
| Ingestion | Real APIs, separate job | Yes |

`mocks/node.ts`:

```ts
import { setupServer } from "msw/node";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);
```

`vitest.setup.ts`:

```ts
import { afterAll, afterEach, beforeAll } from "vitest";
import { server } from "./mocks/node";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

`playwright.config.ts`:

```ts
export default defineConfig({
  webServer: {
    command: "pnpm dev:mock",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
```

**This is the biggest CI win:** every PR runs E2E and Lighthouse without provisioning Neon or secrets.

---

## 13. What works / doesn't in mock mode

| Works | Doesn't |
|---|---|
| All public pages, hubs, entity pages | Real ingestion / cron |
| Leaderboard from fixtures | Persistence of admin edits |
| Search, filters, calculator | Real click analytics |
| Empty / error / loading states | Email sending |
| `/go/` redirect (fixture offers) | Affiliate revenue attribution |
| Sitemap / robots / JSON-LD | — |
| Full E2E + Lighthouse | — |

Document this in the README so nobody expects a working cron locally.

---

## 14. Acceptance criteria

- [ ] `pnpm dev:mock` works on a clean clone with **no `.env`** and **no database**
- [ ] Home, 4 hubs, 24 entity pages, leaderboard, search, calculator all render
- [ ] No console errors, no failed requests
- [ ] `?scenario=empty|error|slow` produces the right UI states
- [ ] `pnpm test` passes without `DATABASE_URL`
- [ ] `pnpm test:e2e` passes without `DATABASE_URL`
- [ ] `pnpm build:mock` succeeds; production build with mock mode fails
- [ ] Fixtures validate against Zod in CI
- [ ] Mock provider adds **zero** bytes to the production bundle (dynamic import + dead-code elimination)

---

## 15. Session 1 checklist (updated)

1. Scaffold Next.js 16 + Tailwind v4 + HeroUI v3
2. Design tokens + app shell
3. Zod schemas + `lib/env.ts` + `lib/cache-tags.ts`
4. `data/seed/*.json` (24 entities) + contract test
5. Repository interface + mock repository + DB repository stub
6. MSW: handlers, browser worker, node server, provider, toolbar
7. `/go/[offerId]` route (fixture offers)
8. CI: typecheck, lint, test, `build:mock`, Lighthouse on `start:mock`
9. Landing page + calculator stub
10. Deploy preview

**Done when:** `pnpm dev:mock` shows the full UI on a machine with no database, and CI is green.
