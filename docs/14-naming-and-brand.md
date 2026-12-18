# 14 — Naming & Brand Architecture

> **Domain decision** — FreeRank owns freerank.dev. Use https://freerank.dev as the production origin. Earlier domain candidates and purchase instructions below are historical. See the [deployment handoff](20-refactor-roadmap.md#production-handoff).

**Status:** Draft v2 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09
**Availability:** verified against Verisign RDAP on 2026-12-09. Re-check before purchase.

Names the umbrella brand, the organization, and the hub structure (`models.`, `tools.`, `video.`, `dev.`).

---

## 1. First: subdomains vs subfolders

| Structure | SEO authority | Brand clarity | Ops |
|---|---|---|---|
| **Subfolders** — `site.com/models`, `/tools`, `/video`, `/dev` | ✅ All authority to one domain | One brand | One deploy |
| **Subdomains** — `models.site.com`, `tools.site.com` | ⚠️ Treated as separate sites; authority splits | Each hub feels standalone | 4 deploys, 4 sitemaps |
| **Domain per hub** — `freerank.dev`, `freetoolindex.com` | ⚠️ Split until each earns links | Strong per-hub identity | 4 sites |

**For a new domain, subdomains are a handicap.** You would build authority for four weak sites instead of one strong one.

**Recommendation:** subfolders on the flagship at launch. Own the hub domains and 301 them to the subfolders. Promote a hub to its own domain only when it has its own audience (Phase 4+).

The **FreeIndex family** makes subdomains unnecessary: each hub already has an exact-match domain.

---

## 2. Naming criteria

| Criterion | Weight | Why |
|---|---|---|
| Works as `models.<brand>.com` without redundancy | High | Stated architecture |
| 2–3 syllables, easy in English + Hindi | High | India + global |
| Broad enough for models, tools, video, dev | High | Multi-hub future |
| Evokes free/open/discovery | Medium | The wedge |
| `.com` available | High | Trust + type-in |
| No trademark conflict | **Critical** | Legal risk |
| Short social handles | Medium | X, GitHub, YouTube |

**Avoid:** "Model" in the umbrella (redundant with `models.`), vendor trademarks (GPT, Claude, Midjourney), hyphens, numbers, and "AI" alone (crowded, forgettable).

---

## 3. Verified availability

| Name | Domain | .com | Role |
|---|---|---|---|
| **FreeRank** | freerank.dev | ✅ | Flagship (launch hub) |
| **FreeIndex** | freeindex.com | ❌ taken | Network name — trade name only |
| The Free Index | thefreeindex.com | ✅ | Optional umbrella page |
| **FreeToolIndex** | freetoolindex.com | ✅ | Hub 2 |
| **FreeVideoIndex** | freevideoindex.com | ✅ | Hub 3 |
| **FreeDevIndex** | freedevindex.com | ✅ | Hub 4 |
| FreeImageIndex | freeimageindex.com | ✅ | Optional hub |
| FreeAgentIndex | freeagentindex.com | ✅ | Optional hub |
| **FreeIndex Media** | freeindexmedia.com | ✅ | Commercial org |
| **FreeIndex Labs** | freeindexlabs.com | ✅ | Engineering label |
| FreeSignpost | freesignpost.com | ✅ | Creative fallback |
| FreeKeel | freekeel.com | ✅ | Creative fallback |
| ModelLibre | modellibre.com | ✅ | Rejected — redundant with `models.` |
| ModelHeap | modelheap.com | ✅ | Rejected — "heap" reads cheap |

**Checked and taken:** FreeAtlas, FreeHive, FreeNest, Aperto, ModelScout, ModelIndex, ModelRadar, ModelLens, ModelBoard, FreeStack, ZeroStack, FreeBench, FreeGrid, FreeCompass, FreeAlmanac, FreeTrove, FreeLoom, FreePantry, FreeDock, FreePier, FreeHelm, ZeroFee, PayZero, ZeroCost, NoPay, FreePass, FreePath, FreeMesh, FreeLattice, FreeScope, FreePulse, FreeSignal, FreeRadar, FreeSonar, FreePrism, FreeLens, FreeCanvas, FreeStudio, FreeWorks, FreeCommons.

**Pattern:** the `.com` namespace is exhausted for common single words. Availability lives in **compound exact-match names** — which is exactly what an index needs.

---

## 4. Recommendation: the FreeIndex system

```
Flagship        FreeRank      freerank.dev
Network         FreeIndex           (trade name; thefreeindex.com optional)
Commercial org  FreeIndex Media     freeindexmedia.com
Engineering     FreeIndex Labs      freeindexlabs.com
Affiliate       FreeIndex Partners  (page on org site)
Sponsors        FreeIndex Spotlight (page on org site)
Newsletter      The Index
```

**Tagline:** *"Every free model. Ranked daily."*
**Network line:** *"The index of free AI."*

### Why this wins

| Reason | Detail |
|---|---|
| **Exact-match SEO** | "free model index" is the product. The domain says it. |
| **One system, every hub** | FreeRank → FreeToolIndex → FreeVideoIndex → FreeDevIndex. No renaming later. |
| **No subdomain redundancy** | Each hub can stand alone as `freetoolindex.com`; no `models.modelX.com`. |
| **Already the working name** | No rebrand cost. Docs, schema, and repo already use it. |
| **Media-ready** | FreeIndex Media / Partners / Spotlight cover affiliate, sponsorship, and ads. |
| **All key .coms available** | Rare for a coherent family in 2026. |

**Weakness, stated honestly:** descriptive names are weak trademarks. For a directory, exact-match + data quality beats cleverness. The brand is earned by the index, not the word.

### Architecture

```
freerank.dev                  → flagship + calculator
freerank.dev/models           → canonical SEO pages
freerank.dev/tools
freerank.dev/video
freerank.dev/dev

freetoolindex.com   → 301 → freerank.dev/tools
freevideoindex.com  → 301 → freerank.dev/video
freedevindex.com    → 301 → freerank.dev/dev

models.freerank.dev → 301 → /models   (only if subdomains are ever needed)
```

---

## 5. What to buy now (budget-aware)

| Tier | Domains | Cost/yr | When |
|---|---|---|---|
| **Minimum** | freerank.dev | ~$12 | Now |
| **Network reserve** | + freetoolindex.com, freevideoindex.com, freedevindex.com | ~$45 total | Now, if cash allows |
| **Org** | + freeindexmedia.com, freeindexlabs.com | ~$70 total | At first revenue |
| **Umbrella** | + thefreeindex.com | ~$82 total | Phase 4, optional |

**Do not buy 10 domains "just in case."** One flagship + the three hub domains is enough to protect the system.

**Registrar:** Cloudflare (at-cost), auto-renew, registrar lock, 2FA, DNSSEC.

---

## 6. Organization naming

| Layer | Name | Use |
|---|---|---|
| **Product brand** | FreeRank | Website, social, newsletter |
| **Paid tier** | **FreeRank Pro** | Advanced filters, hourly metrics, regions, API (Phase 6) |
| **Network** | FreeIndex | Umbrella when more hubs exist |
| **Commercial org** | **FreeIndex Media** | Affiliate contracts, sponsors, invoices |
| **Engineering label** | **FreeIndex Labs** | Open source, GitHub org, ADRs |
| **Affiliate program** | **FreeIndex Partners** | Commission program |
| **Sponsor program** | **FreeIndex Spotlight** | Featured placements |
| **Newsletter** | **The Index** | Weekly free-tier changes |

**Legal entity (only when revenue forces it):**
- Sole proprietor → `FreeIndex Media` (Udyam + current account)
- LLP → `FreeIndex Media LLP`
- Pvt Ltd → `FreeIndex Technologies Private Limited`

**Why "Media":** affiliate, sponsorship, and advertising are media businesses. It covers all three revenue streams and does not lock the network into "AI".

**Why "Labs":** gives engineering and open-source work a credible home and a separate GitHub org (`freeindex-labs`).

---

## 7. Brand system

| Element | Specification |
|---|---|
| Wordmark | "FreeRank" — Inter 600; `Free` in ink, `Rank` in mint |
| Network wordmark | "FreeIndex" — same treatment |
| Mark | Index bars / grid globe, 1.5px stroke, mint on dark |
| Colors | bg `#101B1A`, accent `#19C98A` (mint highlight `#72F2C0`) |
| Voice | Direct, factual, slightly dry. No hype. |
| Tagline | "Discover. Compare. Rank free AI." |
| Social | `@freemodelindex` on X; GitHub `freeindex-labs` |
| Email | `hello@freerank.dev`, `privacy@`, `sponsors@` |

**Do not:** use a robot, brain, or sparkle icon. Every AI site uses them. An index/grid mark matches the product.

---

## 8. Trademark & handle checklist

Before paying:

- [ ] WHOIS confirms available at purchase time (RDAP result can change)
- [ ] USPTO TESS search
- [ ] EUIPO search
- [ ] India IP search (ipindia.gov.in)
- [ ] Social handles: X, GitHub, YouTube, LinkedIn
- [ ] No existing product with the same name in AI/directory space
- [ ] No vendor trademark in the name
- [ ] Registrar: Cloudflare, auto-renew, lock, 2FA
- [ ] Buy defensive variants only after traction

---

## 9. Decision log

| Date | Decision | Notes |
|---|---|---|
| 2026-12-09 | FreeAtlas / FreeHive / FreeNest rejected | All registered |
| 2026-12-09 | FreeIndex family selected | All key .coms verified available |
| 2026-12-09 | freerank.dev = flagship | Exact-match SEO, already in docs |
| — | Purchase | Pending |
| — | Subdomain rollout | Deferred to Phase 4; subfolders first |

---

## 10. Open questions

1. Buy the three hub domains now (~$45) or wait for Phase 3?
2. Use `thefreeindex.com` as the umbrella page, or keep "FreeIndex" as a trade name only?
3. Which hub launches second — Tools or Video?

---

## 11. Copyright, licensing & ownership

**Copyright is automatic.** Under the Berne Convention and India's Copyright Act 1957, the author owns the work from the moment it is created. Registration is optional and not required to enforce. A notice is still worth adding — it removes ambiguity and looks professional.

### Who owns what

| Asset | Owner now | After incorporation |
|---|---|---|
| Docs, code, editorial, Free Score | **Mohanraj Venkatachalam** (individual) | FreeIndex Media / Pvt Ltd, via written IP assignment |
| Name and logo | Trademark, not copyright | Same |
| Third-party data | Its owners (OpenRouter CC BY 4.0, etc.) | Same |

**Rule:** until a company exists, use the personal name. `© 2026 FreeRank` is not a legal entity and weakens the notice. After incorporation, assign the IP in writing and switch to `© 2026 FreeIndex Media`.

### Exact notices

Docs / repo footer:

```
© 2026 Mohanraj Venkatachalam. All rights reserved.
```

Website footer:

```
© 2026 FreeRank · A project by Mohanraj Venkatachalam
```

`package.json`:

```json
{
  "author": "Mohanraj Venkatachalam",
  "license": "UNLICENSED"
}
```

**Private repo → `UNLICENSED`, no `LICENSE` file.** Do not add MIT by accident — it lets anyone clone the site.

### License decision

| Scenario | Code | Data / API | Editorial | Brand |
|---|---|---|---|---|
| **Now — private, pre-revenue** | `UNLICENSED` | All rights reserved | All rights reserved | All rights reserved |
| **Launch — public data, private code** | `UNLICENSED` | CC BY 4.0 | All rights reserved | All rights reserved |
| **Open source (Phase 4+)** | MIT | CC BY 4.0 | CC BY-NC 4.0 or reserved | All rights reserved |

**Recommendation:** stay `UNLICENSED` through Phase 3. At launch, publish the **dataset / API** under CC BY 4.0 — it feeds citations and AEO — while the code and editorial stay reserved. Open-source the code only if contributions or trust outweigh the cloning risk.

**MIT vs Apache-2.0:** MIT is shorter and more familiar. Apache-2.0 adds a patent grant and a trademark clause — worth it only if you have patents or large corporate contributors. You don't.

**Why not AGPL:** it only triggers on network use, enforcement is expensive, and it scares contributors. A competitor who clones the site will ignore it. The moat is the daily pipeline, data, and brand — not the React code.

**Contributions:** use DCO sign-off, not a CLA, unless you plan to sell a proprietary version. A CLA lets you relicense; it also adds friction.

**If you open-source, split the repo legally:**

```
/LICENSE          MIT — code only
/LICENSE-DATA     CC BY 4.0 — data/seed, API responses
/TRADEMARK.md     FreeRank name + logo, all rights reserved
```

Never put one root `LICENSE` over code, data, and brand together — it grants rights to assets you meant to keep reserved.

**Dependencies:** run `pnpm licenses list`; avoid GPL/AGPL packages in the app. Fonts and icons carry their own licenses (Inter OFL, Lucide ISC).

### Third-party data

| Source | License | Obligation |
|---|---|---|
| OpenRouter | CC BY 4.0 | Attribute + link; do not relicense their data |
| Hugging Face | Per-model license | Show the license; download counts are facts |
| GitHub | API ToS | Stars are facts; attribute the API |
| LM Arena / Artificial Analysis | Check ToS | Cite; don't republish raw datasets |

Facts (a download count, a rank) are not copyrightable. Your **selection, scoring, descriptions, and charts** are.

### Trademark

- `™` can be used without registration if you intend to claim the name.
- Never use `®` before registration.
- Copyright ≠ trademark. The copyright notice does not protect the name.

### Do not

- Copy a copyright line from another site.
- Put a company name you have not registered.
- Claim copyright over OpenRouter / Hugging Face data.
- Add a restrictive license to facts — unenforceable and it hurts citations.

**Cost:** ₹0. Optional registration in India is roughly ₹500–5,000 per work; skip it until revenue.
