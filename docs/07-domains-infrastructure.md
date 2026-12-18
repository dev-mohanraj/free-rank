# 07 — Domains & Infrastructure

> **Domain decision** — FreeRank owns freerank.dev. Use https://freerank.dev as the production origin. Earlier domain candidates and purchase instructions below are historical. See the [deployment handoff](20-refactor-roadmap.md#production-handoff).

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09

Everything about names, hosting, data, email, monitoring, security, and operations — with the exact free tiers and the triggers that force an upgrade.

---

## 1. Domain strategy

### Naming criteria

| Criterion | Weight | Why |
|---|---|---|
| `.com` available | High | Trust, type-in traffic |
| ≤ 15 characters | Medium | Memorability |
| No trademark conflict | **Critical** | Legal risk |
| Describes the category | Medium | SEO + clarity |
| Brandable (works beyond models) | High | Multi-site future |
| Pronounceable in English + Hindi | Medium | Global reach |

### Shortlist

| Name | Domain | Verdict |
|---|---|---|
| **FreeRank** | freerank.dev | ✅ Top pick — descriptive, extensible, SEO-clean |
| ModelRadar | modelradar.ai | Strong brand, `.ai` premium cost |
| ZeroCost | zerocost.ai | Punchy, social-friendly, crowded namespace |
| FreeAIStack | freeaistack.com | Matches calculator; narrower |
| OpenModelIndex | openmodelindex.com | Good if positioning shifts to open-source |

### Rules

- Buy the `.com` if available. Avoid hyphens and numbers.
- **Do not** use a vendor trademark (no "GPT", "Midjourney", "Claude" in the domain).
- Check trademark: USPTO TESS, EUIPO, India IP search — before purchase.
- Buy 1–2 defensives only **after** traction (e.g., `.ai`, common typo). Not before.
- Registrar: **Cloudflare Registrar** (at-cost, free DNS, no upsells).
- Registrant: your own name (individual) until an entity exists.

### Subdomain vs subfolder

Use **subfolders** for languages (`/hi`), categories (`/free-ai/video`), and future hubs on the same domain. Use subdomains only for separate products with separate brands (Phase 6).

---

## 2. Hosting

### Decision matrix

| Option | Cost | Commercial use | Next.js support | Verdict |
|---|---|---|---|---|
| **Vercel Hobby** | $0 | ❌ **Not allowed** | Native | Phase 0–2 only |
| **Vercel Pro** | $20/mo | ✅ | Native | Phase 3+ (recommended) |
| Cloudflare Workers (OpenNext) | $0 | ✅ | Good, rougher | Free-commercial fallback |
| Netlify | $19/mo | ✅ | Good | Alternative |
| VPS (Hetzner) | €5/mo | ✅ | Manual | Cheapest at scale, most ops |

**Plan:** Hobby for validation → Pro when monetized → revisit at 100k sessions.

### Why Vercel for this project

- Native ISR + on-demand revalidation (`revalidateTag`) — core to the 12:00 refresh.
- Preview deploys per PR (essential for QA bots).
- Edge CDN + image optimization included.
- Zero config for Next.js 16.

**Risk:** cost at scale. Mitigate with static-first architecture, R2 for images, and a migration plan to Cloudflare if bandwidth costs exceed revenue.

---

## 3. Database

### Neon Postgres (free)

| Resource | Free allowance |
|---|---|
| Projects | 100 |
| Storage | 1 GB/project (20 GB total) |
| Compute | 100 CU-hours/project/mo |
| Egress | 5 GB/project/mo |
| Branches | 10/project |
| Scale to zero | After 5 min (cannot disable) |
| Backups | 6 h instant restore, 1 manual snapshot |

### Sizing sanity check

- 500 entities × 365 daily snapshots ≈ 182K rows/year.
- At ~200 bytes/row ≈ 36 MB/year. **1 GB lasts decades** for this dataset.
- Compute: pages are ISR, so DB is hit at revalidation (~1–2 CU-h/mo), not per visitor.

### Schema practices

- `snake_case` tables, plural names.
- `id` = UUID or `bigint generated always as identity`.
- `created_at`, `updated_at` on every table.
- Soft delete only where needed (`deleted_at`), otherwise hard delete.
- Indexes on: slug, category, score, `snapshot_date`, foreign keys.
- Use `numeric` for scores, `bigint` for counts.

### Branching workflow

| Branch | Use |
|---|---|
| `main` | Production |
| `preview/*` | Per-PR (Neon branch, copy-on-write) |
| `dev` | Local development |

### Backup & restore

- Neon instant restore (6 h) covers most mistakes.
- Weekly logical dump to R2 (pg_dump, gzipped) — 30-day retention.
- Test restore quarterly. An untested backup is not a backup.

---

## 4. Email

### Resend

| Item | Free |
|---|---|
| Transactional | 3,000/mo, 100/day |
| Broadcasts | Unlimited to 1,000 contacts |
| Domains | 3 |
| Logs | 3 days |

### DNS setup (do once, Phase 1)

| Record | Purpose |
|---|---|
| `MX` | Receiving (if inbound) |
| `SPF` (`v=spf1 include:amazonses.com ~all`) | Sender authorization |
| `DKIM` (Resend-provided) | Signature |
| `DMARC` (`p=none` → `quarantine` after 30 days) | Policy + reporting |
| `Return-Path` | Bounce handling |

### Sending rules

- Transactional from `noreply@domain`; newsletter from `news@domain` with a real reply-to.
- Double opt-in for the newsletter; unsubscribe in every send.
- Keep bounce rate < 2%, complaint rate < 0.1%.
- Warm up: send to engaged segments first, ramp volume.
- Never buy a list.

### Email types

| Type | Trigger | Provider |
|---|---|---|
| Waitlist confirmation | Signup | Resend transactional |
| Magic link (if accounts) | Login | Resend |
| `/changes` newsletter | Weekly | Resend Broadcasts |
| Data correction notice | Manual | Resend |
| Sponsor/contact replies | Manual | Inbox |

---

## 5. Storage & assets

| Asset | Where | Notes |
|---|---|---|
| Logos/icons | Repo (`/public`) or R2 | Optimized, ≤ 20 KB each |
| OG images | Generated at edge (`ImageResponse`) | Cached at CDN |
| Backups | Cloudflare R2 | 10 GB free, no egress fees |
| Screenshots (evidence) | R2, private | For free-tier verification |
| User uploads | None (no UGC until Phase 5) | — |

---

## 6. Analytics & monitoring

| Need | Tool | Free tier | Notes |
|---|---|---|---|
| Page analytics | **Umami Cloud** or Cloudflare Web Analytics | 100k events/mo | Cookie-free, no banner |
| Search performance | Google Search Console | Free | Primary SEO source |
| Errors | **Sentry** | 5k errors/mo | Client + server |
| Uptime | Better Stack / UptimeRobot | 10 monitors | 1-min checks on key routes |
| Cron status | GitHub Actions + email | Free | Alert on failure |
| Logs | Vercel logs | Included | 1-day retention on Hobby |
| Revenue | Network dashboards + sheet | Free | Reconcile monthly |

**Alert routing:** all critical alerts → email + push. One channel, not five.

---

## 7. Security

> Full attack surface, threat table, and launch checklist: `13-security-threat-model.md`.

### Headers (set in `next.config` / middleware)

```
Content-Security-Policy
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
X-Frame-Options: DENY (or frame-ancestors 'none')
```

### Practices

- Secrets in Vercel env vars, never in repo.
- Zod-validated env at boot.
- `/go/[offerId]` rate-limited (per IP + offer) to prevent click fraud.
- Admin routes behind auth + IP allowlist if possible.
- No PII in analytics or click logs (hashed session, country, path only).
- Dependency audit in CI; high/critical blocks merge.
- Least-privilege API tokens (read-only where possible).
- Rotate tokens quarterly; revoke on suspicion.

### Rate limits

| Route | Limit |
|---|---|
| `/go/*` | 60/min per IP |
| `/api/*` (public) | 60/min per IP |
| Newsletter signup | 5/min per IP + Turnstile |
| Admin | 20/min per IP; 5 failures → 15-min lockout |

---

## 8. Environments & CI/CD

```
Local ──► PR (preview + Neon branch) ──► main (prod) ──► cron (12:00 UTC)
```

### Pipeline

1. Push → GitHub Actions: typecheck, lint, unit, contract.
2. Build → bundle budget check.
3. Deploy preview → E2E + Lighthouse + axe.
4. Merge to `main` → migrate DB → deploy prod.
5. Post-deploy: smoke test (home, entity, `/go/`, sitemap).
6. Rollback: redeploy previous tag; migrations are additive-safe.

### Cron architecture

```
GitHub Actions (12:00 UTC)
  → pnpm ingest        (OpenRouter, HF, GitHub)
  → pnpm score         (Free Score v1)
  → pnpm snapshot      (metrics_daily)
  → POST /api/revalidate?tag=leaderboard,models
  → write job summary + alert on failure
```

- Idempotent: re-running the same day overwrites, never duplicates.
- Timeout: 10 min. Fail fast, alert, leave yesterday's data live.
- Display actual `last_run_at`, not the scheduled time.

---

## 9. Runbook

### Deploy

```bash
git checkout main && git pull
pnpm install --frozen-lockfile
pnpm db:migrate        # additive only
git push origin main   # triggers deploy
```

### Rollback

1. Vercel → Deployments → previous → Promote.
2. If migration is incompatible, apply forward-fix migration immediately.
3. Post-incident note in `docs/incidents/`.

### Incident levels

| Level | Example | Response |
|---|---|---|
| **P1** | Site down, data corrupted | Immediate, rollback first |
| **P2** | Cron failed, page errors | Same day |
| **P3** | Visual bug, slow page | Next working session |
| **P4** | Copy typo | Batch weekly |

### Common failures

| Symptom | Likely cause | Fix |
|---|---|---|
| 500 on entity page | Missing data field | Zod default or null guard |
| Stale leaderboard | Revalidation webhook failed | Manual `revalidateTag` |
| Cron timeout | API rate limit | Backoff + partial ingest |
| Email not delivered | DMARC/DKIM misconfig | Check DNS + Resend logs |
| High CLS | Image without dimensions | `width`/`height` or `fill` + aspect |
| Bundle regression | New client component | Move to server or dynamic import |

---

## 10. Cost summary

| Item | Phase 0–2 | Phase 3–4 | Phase 5 |
|---|---|---|---|
| Domain | $12/yr | — | — |
| Hosting | $0 (Hobby) | $20/mo (Pro) | $20–40/mo |
| Database | $0 (Neon free) | $0 | $19/mo (Launch) |
| Email | $0 (Resend free) | $0 | $20/mo |
| Analytics | $0 | $0 | $0–9/mo |
| Errors | $0 | $0 | $0 |
| Storage | $0 (R2 free) | $0 | $0–5/mo |
| **Total** | **$1/mo amortized** | **$20/mo** | **$60–90/mo** |

---

## 11. Migration triggers

| Trigger | Move to | Effort |
|---|---|---|
| Ads/affiliate live | Vercel Pro | 5 min |
| > 100k sessions/mo | R2 images + aggressive cache | 1 day |
| Bandwidth cost > revenue | Cloudflare Workers (OpenNext) | 2–3 days |
| DB > 800 MB | Neon Launch | 5 min |
| Newsletter > 1,000 | Resend paid | 5 min |
| Second site | Turborepo + separate Vercel project | 2–3 days |
| Team > 1 dev | Staging environment + branch protection | 1 day |

---

## 12. Infrastructure checklist (Phase 0)

- [ ] Domain registered at Cloudflare, auto-renew on
- [ ] GitHub repo (private during build, public optional later)
- [ ] Vercel project linked, preview + prod
- [ ] Neon project + `main` branch + connection string in env
- [ ] Resend account + domain verified (SPF/DKIM/DMARC)
- [ ] Umami site created + script installed
- [ ] Sentry project + DSN in env
- [ ] Uptime monitor on `/`, `/leaderboard`, `/api/health`
- [ ] `robots.txt` + `sitemap.ts` live
- [ ] Security headers verified (securityheaders.com)
- [ ] Backup dump scheduled to R2
- [ ] `docs/runbook.md` committed
