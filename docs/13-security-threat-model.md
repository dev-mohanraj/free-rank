# 13 — Security & Abuse Threat Model

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09
**Scope:** A public, static-first directory with a thin admin, `/go/` redirects, newsletter signup, cron ingestion, and (later) a public API.

---

## 1. What we protect

| Asset | Why it matters | Worst case |
|---|---|---|
| **Availability** | Traffic is the business | Site down during a launch = lost authority |
| **Data integrity** | Scores and free-tier facts are the product | Wrong data = trust collapse |
| **Crawlability** | SEO/AEO is the acquisition channel | Deindexing = zero traffic |
| **Domain & brand** | Type-in traffic, email deliverability | Phishing clone, spam blocklist |
| **Admin access** | Can edit every fact and link | Full content takeover |
| **Email list** | Newsletter is an asset | Spam complaints, GDPR fine |
| **Secrets** | DB, Resend, GitHub, Vercel | Cost attack, data breach |
| **Money** | Affiliate/ads | Click fraud, payout clawback |

**Non-asset:** the public data itself. It is meant to be scraped and cited. We defend integrity and availability, not secrecy.

---

## 2. Threat actors

| Actor | Motivation | Capability |
|---|---|---|
| **Opportunistic bots** | Scrape, spam forms, find endpoints | Low |
| **Competitor** | Scrape data, negative SEO, click fraud | Medium |
| **Affiliate fraudster** | Inflate clicks, cookie stuffing | Medium |
| **Script kiddie** | Defacement, admin brute force | Low–medium |
| **Cost attacker** | Force SSR/DB/OG work to run up bills | Medium |
| **Supply-chain attacker** | Compromised npm package or Action | High |
| **Insider (future)** | Editor abuse | Low |

Most incidents for a site this size are **bots and cost abuse**, not targeted APTs.

---

## 3. Attack surface

```
Internet
├── Public pages (SSG/ISR)          ← cache-busting, scraping
├── /go/[offerId]                   ← open redirect, click fraud
├── /api/search                     ← query flood, injection
├── /api/og/[slug]                  ← CPU/memory abuse
├── /api/revalidate                 ← auth bypass, replay
├── /api/health                     ← info disclosure
├── /admin/*                        ← brute force, CSRF, session theft
├── Newsletter form                 ← spam, enumeration
├── Sitemap / robots / llms.txt     ← scraping surface
└── GitHub Actions cron             ← secret exfiltration, PR abuse
        │
        ├── Neon Postgres
        ├── Resend
        ├── OpenRouter / HF / GitHub APIs
        └── Vercel / Cloudflare
```

---

## 4. "Multiple hits" — what actually happens

People say "DDoS", but there are four different attacks with four different defenses:

| Attack | What it looks like | Cost impact | Primary defense |
|---|---|---|---|
| **Volumetric DDoS** (L3/4) | Millions of packets | Provider absorbs | Vercel/Cloudflare edge |
| **Application flood** (L7) | 10k req/s to `/`, `/go`, `/api` | Function invocations, DB | Cache + rate limit + WAF |
| **Cache-busting** | `/?x=random` per request | Every hit becomes SSR + DB | Canonical URLs, param allowlist |
| **Scraper** | Sequential crawl of all pages | Bandwidth, minor compute | Rate limit, robots, bot rules |

### The single most important defense: cache hit ratio

If 95%+ of public requests are served from CDN, a flood costs almost nothing. The attack only hurts when it reaches the origin.

**Rules:**

1. Public pages are **static/ISR**, never per-request SSR.
2. No `cookies()` / `headers()` in public pages (forces dynamic rendering).
3. **Allowlist query params.** Unknown params → 301 to the canonical URL.
4. Only `page` (integer, bounded), `category`, `sort`, `hosting` are valid.
5. `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`.
6. Strip tracking params (`utm_*`, `ref`) in middleware before the cache key.

```ts
// middleware.ts — canonicalize, don't render
const ALLOWED = new Set(["page", "category", "sort", "hosting"]);
const url = req.nextUrl;
let dirty = false;
for (const key of url.searchParams.keys()) {
  if (!ALLOWED.has(key) && !key.startsWith("utm_")) { dirty = true; break; }
}
if (dirty) {
  const clean = new URL(url);
  for (const key of [...clean.searchParams.keys()]) {
    if (!ALLOWED.has(key) && !key.startsWith("utm_")) clean.searchParams.delete(key);
  }
  return NextResponse.redirect(clean, 301);
}
```

**Cost alarms:** Vercel spend limit, Neon compute alert, Resend quota alert. A cost attack you notice in a week is a bill; noticed in an hour is an incident.

---

## 5. Threat table (prioritized)

| # | Threat | Likelihood | Impact | Phase | Mitigation |
|---|---|---|---|---|---|
| 1 | Cache-busting forces SSR/DB | High | High (cost) | 2 | Param allowlist, static pages, CDN |
| 2 | `/go/` open redirect | Medium | High (phishing) | 0 | Host allowlist, no user URLs, 302, no-store |
| 3 | Click fraud inflates stats | High | Medium | 3 | Rate limit, dedupe, bot filter, anomaly alerts |
| 4 | Admin brute force | High | Critical | 2 | Argon2, lockout, rate limit, 2FA |
| 5 | Revalidate endpoint abuse | Medium | High (cost) | 2 | HMAC + timestamp + rate limit |
| 6 | XSS via ingested model data | Medium | High | 2 | No raw HTML, sanitize, CSP |
| 7 | SSRF via link checker | Medium | High | 2 | IP blocklist, scheme allowlist, no redirects |
| 8 | Newsletter spam / list bombing | High | Medium | 1 | Turnstile, double opt-in, rate limit |
| 9 | OG image generation abuse | Medium | Medium | 4 | Cache, validate slug, timeout |
| 10 | Scraping / content theft | Certain | Low | 2 | Accept + rate limit; we want citations |
| 11 | Dependency compromise | Low | Critical | 0 | Lockfile, audit, pin Actions, 2FA |
| 12 | Secret leak | Medium | Critical | 0 | Env vars, gitleaks, rotation |
| 13 | Email spoofing | Medium | High | 1 | SPF, DKIM, DMARC reject |
| 14 | Domain hijack | Low | Critical | 0 | Registrar lock, 2FA, DNSSEC |
| 15 | Preview deploy exposure | High | High | 0 | Vercel preview protection |
| 16 | Clickjacking | Low | Medium | 0 | `frame-ancestors 'none'` |
| 17 | Admin CSRF | Medium | High | 2 | SameSite=Strict, origin check, token |
| 18 | Search SQL injection | Low | High | 2 | Parameterized queries only |
| 19 | Prompt injection (AI pipeline) | Medium | Medium | 5 | Data ≠ instructions, human gate |
| 20 | Account takeover (future) | Low | High | 5 | Magic link, short expiry, single use |

---

## 6. `/go/[offerId]` — the most sensitive route

It is the only public route that performs an action (redirect + write).

### Threats

| Threat | Example | Fix |
|---|---|---|
| **Open redirect** | `?url=evil.com` | Never accept a URL from the request |
| **Enumeration** | Scan IDs to map offers | UUIDs; 404 on unknown; rate limit |
| **Click fraud** | 10k hits from one IP | Per-IP + per-offer limit; dedupe window |
| **Affiliate stuffing** | Inject someone else's tag | Store URLs server-side; sign at write time |
| **Phishing via DB edit** | Admin account compromised | Host allowlist per offer; review diff |
| **Cache poisoning** | CDN caches a 302 | `Cache-Control: no-store` |

### Implementation rules

```ts
// app/go/[offerId]/route.ts
export async function GET(req: Request, { params }: { params: Promise<{ offerId: string }> }) {
  const { offerId } = await params;

  // 1. UUID shape check
  if (!UUID_RE.test(offerId)) return new Response(null, { status: 404 });

  // 2. Rate limit (Upstash / edge)
  const { success } = await goLimiter.limit(ipHash(req));
  if (!success) return new Response(null, { status: 429, headers: { "Retry-After": "60" } });

  // 3. Load offer server-side
  const offer = await getOffer(offerId);
  if (!offer || offer.status === "paused") return new Response(null, { status: 404 });

  // 4. Validate destination host at read time too (defense in depth)
  const target = offer.affiliateUrl ?? offer.destinationUrl;
  if (!isAllowedHost(target, offer.allowedHosts)) return new Response(null, { status: 500 });

  // 5. Log without PII
  await logClick({ offerId, pagePath: refererPath(req), country: geo(req), sessionHash: hash(session(req)) });

  // 6. 302, never 301, never cached
  return new Response(null, {
    status: 302,
    headers: { Location: target, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
```

**Host allowlist:** `offers.allowed_hosts text[]` — the destination must match one entry. Reject `javascript:`, `data:`, `file:`, and non-HTTPS.

---

## 7. Admin panel

Single operator, so keep it simple but hard to brute force.

| Control | Implementation |
|---|---|
| Password storage | Argon2id hash in env (`ADMIN_PASSWORD_HASH`), never plaintext |
| Rate limit | 10/min/IP; 5 failures → 15-min lockout |
| Session | Signed JWT or random token; `HttpOnly; Secure; SameSite=Strict; Path=/admin; Max-Age=7d` |
| CSRF | SameSite=Strict + origin check on Server Actions + token for plain forms |
| 2FA | Optional TOTP (`otplib`), required before Phase 3 |
| Indexing | `noindex`, `robots.txt` disallow, no links from public pages |
| Preview | Enable Vercel Deployment Protection — preview URLs are public by default |
| IP allowlist | Optional; skip if it breaks mobile admin |
| Audit | Log every write: who, what, before/after, IP hash, timestamp |

**Rule:** admin writes are the only place `revalidateTag` is called outside cron. Log them.

### 7.1 Pro accounts & payments (Phase 6)

| Threat | Mitigation |
|---|---|
| OAuth account takeover | Verify Google `email_verified`; bind by `sub`, not email; no password fallback |
| Session fixation / theft | Regenerate session on login; `HttpOnly; Secure; SameSite=Lax`; short-lived + refresh |
| Entitlement bypass | `requirePro()` server-side on every `/pro` route and `/api/pro/*`; never trust client flags |
| Webhook forgery | Verify provider signature; reject unknown event types |
| Webhook replay | Idempotency key + timestamp window; store processed event IDs |
| Subscription sharing | Session/device limits; anomaly alert — not DRM |
| Refund abuse | Provider dispute flow; one 7-day refund per customer |
| PII in logs | No email in Sentry; hash user IDs in analytics |
| Deleted user retains access | Cascade entitlements; revoke sessions on delete |

**Rule:** payment state is a server fact. The UI may hide a button; the server must deny the request.

---

## 8. Public endpoints

### `/api/revalidate`

| Risk | Fix |
|---|---|
| Secret guessing | 32+ byte secret, constant-time compare |
| Replay | Timestamp header, reject > 5 min old |
| GET abuse | POST only |
| Flood | Rate limit + IP allowlist if stable |

```ts
const ts = req.headers.get("x-timestamp");
const sig = req.headers.get("x-signature");
const body = await req.text();
if (!ts || !sig || Math.abs(Date.now() - Number(ts)) > 300_000) return unauthorized();

const expected = createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex");
const ok = timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
if (!ok) return unauthorized();
```

### `/api/health`

Return `{ ok: true }` only. No versions, no DB details, no env names.

### `/api/og/[slug]`

- Validate slug against DB (404 if unknown).
- Cache at CDN (`s-maxage=86400`).
- Timeout 3 s; max 1 concurrent render per instance.
- Rate limit by IP.
- Don't accept arbitrary text/fonts from query params.

### `/api/search`

- Only exists if the catalog exceeds ~2,000 items.
- Parameterized SQL or Postgres FTS; never string concatenation.
- `q` max 64 chars; results max 20.
- Rate limit 30/min/IP; cache popular queries for 60 s.

---

## 9. Data ingestion & rendering

### XSS via third-party data

Model names, descriptions, and provider text come from external APIs. Treat all of it as hostile.

| Rule | Why |
|---|---|
| React escapes by default | Don't bypass it |
| **No `dangerouslySetInnerHTML`** with external strings | Direct XSS |
| If markdown is supported: `react-markdown` + `rehype-sanitize` allowlist | Strips scripts/handlers |
| URL fields: allow `https:` only | Blocks `javascript:` |
| CSP with nonces | Second line of defense |
| Zod length limits on every string | Prevents payload stuffing |

### SSRF via link checker

The daily link checker fetches outbound URLs. That is a server-side request forgery vector.

**Block:**
- Private IPv4: `10/8`, `172.16/12`, `192.168/16`, `127/8`, `169.254/16`, `0.0.0.0/8`
- Private IPv6: `::1`, `fc00::/7`, `fe80::/10`
- Cloud metadata: `169.254.169.254`, `metadata.google.internal`
- Non-HTTP(S) schemes
- Redirects to blocked IPs (validate every hop)
- DNS rebinding: resolve once, pin the IP, connect to it with `Host` header

**Limits:** 5 s timeout, 1 MB max body, 3 redirects, `HEAD` first.

**Better:** don't fetch arbitrary URLs at all. Check only domains in the `offers` allowlist.

### Prompt injection (AI content pipeline)

When an agent reads scraped pages, that text can contain instructions.

- Scraped content is **data**, never instructions.
- Agents have tool allowlists and no secrets in context.
- Output is validated by Zod and **human-approved** before publish.
- No agent executes code or shell commands derived from scraped text.

---

## 10. Supply chain

| Vector | Control |
|---|---|
| Malicious npm package | Lockfile, `pnpm audit`, Renovate, review new deps > 30 KB, 2FA on npm |
| Typosquatting | Verify package name + repo before install |
| Compromised GitHub Action | Pin by commit SHA, not `@v4` |
| PR from fork stealing secrets | Never `pull_request_target` with secrets; use `pull_request` |
| Over-privileged token | `permissions: contents: read` default |
| Secret in repo | `gitleaks` pre-commit + CI; `.env` gitignored |
| Leaked Vercel/Neon token | 2FA, scoped tokens, rotate quarterly |

---

## 11. Domain & email

| Control | Why |
|---|---|
| Registrar lock + 2FA | Domain hijack is catastrophic |
| DNSSEC | Prevent DNS spoofing |
| CAA record | Restrict certificate issuance |
| SPF + DKIM + DMARC (`p=quarantine` → `p=reject`) | Stop spoofed email from your domain |
| DMARC aggregate reports | Detect spoofing attempts |
| Certificate Transparency monitoring | Detect typosquat clones |
| Brand monitoring | Google Alerts for "FreeModelIndex" + phishing variants |

**Note:** a phishing clone of a free-tools directory is plausible. Register the obvious typo variants only after traction (cost control), but monitor from day one.

---

## 12. Client-side

### Headers

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-<random>';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  font-src 'self';
  connect-src 'self' https://<analytics-host>;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

- `style-src 'unsafe-inline'` is a pragmatic trade-off for Tailwind/HeroUI inline styles; keep scripts nonce-based.
- No third-party scripts beyond one analytics tool.
- If an ad network is added later, it needs its own CSP entry and a consent review.

### Clickjacking

`frame-ancestors 'none'` + `X-Frame-Options: DENY`.

### localStorage

Saved stacks are user-controlled. **Never trust them server-side.** Validate and re-resolve every slug against the DB before rendering or sharing.

---

## 13. Privacy

| Data | Retention | Notes |
|---|---|---|
| Click events | 12 months | No IP, no raw session; salted hash only |
| Newsletter | Until unsubscribe | Double opt-in, deletion on request |
| Server logs | 7–30 days | Provider default; no PII in custom logs |
| Analytics | 12 months | Cookie-free (Umami/Cloudflare) |

- No PII in Sentry breadcrumbs.
- Deletion request path: `privacy@domain` → manual within 30 days.
- GDPR/DPDP/LGPD: lawful basis = consent (email) / legitimate interest (security logs).

---

## 14. Economic DoS

The cheapest attack against a solo founder is the bill.

| Surface | Cost driver | Control |
|---|---|---|
| SSR pages | Function invocations | Static/ISR, param allowlist |
| DB | Compute hours | ISR, query timeouts, pooler |
| OG images | CPU/memory | Cache, validate, timeout |
| Email | Resend quota | Double opt-in, rate limit, Turnstile |
| Bandwidth | Egress | R2 for images, CDN cache |
| Cron | Actions minutes | Public repo if needed |

**Alerts:** Vercel spend limit, Neon compute, Resend 80% quota, Sentry spike, 5xx rate > 1%.

---

## 15. Priority matrix

### P0 — before public launch

- [ ] Public pages static/ISR; param allowlist + canonical redirect
- [ ] `/go/` host allowlist, UUID check, 302, `no-store`, rate limit
- [ ] Admin: Argon2 hash, rate limit, lockout, secure cookie
- [ ] Revalidate: HMAC + timestamp + POST only
- [ ] CSP + security headers pass (securityheaders.com A)
- [ ] SSRF guard on link checker
- [ ] Secrets in env only; gitleaks in CI
- [ ] Preview deployments protected
- [ ] SPF/DKIM/DMARC
- [ ] Dependency audit in CI; Actions pinned by SHA

### P1 — Phase 2–3

- [ ] Turnstile on newsletter
- [ ] Click anomaly alerts (per-offer spike)
- [ ] DMARC `p=reject`
- [ ] Admin 2FA (TOTP)
- [ ] Audit log for admin writes
- [ ] Cost alerts on all providers
- [ ] Bot management on `/go` and `/api`

### P2 — Phase 4+

- [ ] WAF tuning from real traffic
- [ ] Public API keys + quotas
- [ ] Abuse detection (velocity, ASN reputation)
- [ ] Bug bounty / disclosure policy
- [ ] Penetration test before significant revenue

---

## 16. Incident response

| Stage | Actions |
|---|---|
| **Detect** | Sentry alert, uptime monitor, cost spike, 5xx > 1%, click anomaly |
| **Contain** | Disable `/go` via flag; rotate revalidate secret; block IP/ASN; roll back deploy |
| **Eradicate** | Patch, rotate credentials, remove malicious content |
| **Recover** | Restore backup, revalidate cache, verify sitemap |
| **Learn** | Post-mortem in `docs/incidents/`, one guardrail added |

**Kill switches:** `flags` table → `go_redirects`, `newsletter`, `admin_writes`, `og_images`. Every risky surface can be turned off without a deploy.

---

## 17. Residual risk (accepted)

| Risk | Why accepted |
|---|---|
| Public data is scraped | Citations are the strategy; blocking hurts AEO |
| Volumetric DDoS | Provider absorbs; insurance is their job |
| Zero-day in a dependency | Mitigated by pinning + fast patching, not eliminated |
| Solo operator response time | Kill switches + alerts reduce blast radius |
| Determined attacker with budget | Out of scope for a side project |

---

## 18. Launch checklist (security)

- [ ] `curl -I` shows all security headers
- [ ] `/go/random-uuid` → 404, not a redirect
- [ ] `/go/<valid>` → 302, `no-store`
- [ ] `/?evil=1` → 301 to `/`
- [ ] Admin: 6 wrong passwords → 429/lockout
- [ ] `/api/revalidate` without signature → 401
- [ ] Newsletter: 10 rapid submits → 429
- [ ] Search: `<script>alert(1)</script>` renders as text
- [ ] External model name with HTML renders as text
- [ ] Link checker cannot reach `127.0.0.1` or `169.254.169.254`
- [ ] `pnpm audit` clean; Actions pinned by SHA
- [ ] No secret in `NEXT_PUBLIC_*`
- [ ] Preview URL requires auth
- [ ] DMARC record present
- [ ] Restore from backup tested
