# 05 — AI Workforce

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09

How AI is used to run a one-person company: which skills exist, which agents do which jobs, which bots review work, how impact is assessed, and where humans must stay in the loop.

**Core principle:** AI drafts, humans decide. No AI output reaches production without a named human owner.

---

## 1. Operating model

```
Founder (owner, editor, final approver)
   │
   ├── Research agent      → market, competitors, keywords
   ├── Data agent          → ingest, verify, normalize free-tier facts
   ├── Content agent       → draft entity/compare/alternatives pages
   ├── SEO agent           → technical audits, internal links, metadata
   ├── AEO agent           → citation tracking, answer boxes, llms.txt
   ├── QA agent            → tests, visual diffs, accessibility
   └── Support agent       → inbox triage, correction requests
```

Agents are **roles**, not separate products. One model can play several roles with different instructions and tools.

---

## 2. Skill library

A "skill" is a reusable, versioned instruction set with a defined input, output, and quality bar. Store in `skills/<name>/SKILL.md`.

| Skill | Trigger | Input | Output | Quality bar |
|---|---|---|---|---|
| `market-research` | New category/phase | Keyword + country | Demand table, sources | Every number sourced + dated |
| `competitor-audit` | Monthly | Competitor URLs | Feature/traffic gap table | No unverified claims |
| `keyword-map` | New hub | Seed terms | Cluster → URL map | Intent + volume + difficulty |
| `entity-research` | New model/tool | Name + provider | Verified facts + source URLs | 2 sources per free-tier claim |
| `free-tier-verify` | Weekly | Entity list | Updated limits + `as_of` | Screenshot/URL evidence |
| `page-draft` | New page | Entity data + template | 300+ word draft + FAQ | No invented facts |
| `metadata-write` | New page | Page intent | Title, description, OG | ≤ 60 / 140–160 chars |
| `schema-jsonld` | New template | Entity type | Valid JSON-LD | Passes Rich Results test |
| `internal-link` | Weekly | Published pages | Link suggestions | Relevant, ≤ 3 clicks |
| `seo-audit` | Weekly | GSC + crawl | Issue list + fixes | Prioritized by impact |
| `aeo-check` | Weekly | 20 prompts | Citation log | Same prompts every week |
| `content-edit` | Every draft | Draft | Edited copy | Reads human, no filler |
| `data-qa` | After ingestion | Batch | Pass/fail + anomalies | Zero tolerance on ranges |
| `test-write` | New feature | Spec | Unit + E2E tests | Covers acceptance criteria |
| `pr-review` | Every PR | Diff | Findings by severity | Blocks on guardrail breaches |
| `release-notes` | Weekly | Merged PRs | Changelog | User-facing language |
| `sponsor-outreach` | Weekly | Target list | Personalized emails | No spam, real numbers |
| `newsletter-draft` | Weekly | `/changes` data | Issue draft | One insight, one CTA |

### Skill file format

```md
# Skill: entity-research
## When to use
## Inputs required
## Steps
## Output format
## Quality bar / rejection criteria
## Sources allowed
## Examples
```

Version skills in git. A skill change is a reviewed PR.

---

## 3. Agent roster

### 3.1 Research agent

| | |
|---|---|
| **Job** | Market sizing, keyword clusters, competitor moves |
| **Tools** | Web search, Keyword Planner exports, GSC |
| **Output** | Markdown brief with sourced numbers |
| **Guardrail** | Must label estimates; no number without a source |
| **Cadence** | Monthly + on new hub |

### 3.2 Data agent

| | |
|---|---|
| **Job** | Pull OpenRouter/HF/GitHub data, normalize, detect anomalies |
| **Tools** | APIs, DB read, Zod validators |
| **Output** | Ingestion report + anomaly list |
| **Guardrail** | Read-only on prod; writes only via service layer; rejects whole batch on schema mismatch |
| **Cadence** | Daily (cron) |

### 3.3 Content agent

| | |
|---|---|
| **Job** | Draft entity, alternatives, compare pages from structured data |
| **Tools** | DB read, templates, style guide |
| **Output** | Draft with frontmatter + source list |
| **Guardrail** | Cannot publish; cannot invent specs; must cite data rows |
| **Cadence** | Batch, then human edit |

### 3.4 SEO agent

| | |
|---|---|
| **Job** | Weekly audit: index coverage, CTR outliers, internal links, duplicate metadata |
| **Tools** | GSC API, crawl script, sitemap diff |
| **Output** | Prioritized fix list (max 10 items) |
| **Guardrail** | Proposes diffs, never auto-merges |
| **Cadence** | Weekly |

### 3.5 AEO agent

| | |
|---|---|
| **Job** | Run 20 fixed prompts, log citations, suggest answer-box edits |
| **Tools** | Browser/manual, citation sheet |
| **Output** | Citation delta + top 3 content fixes |
| **Guardrail** | No prompt changes mid-quarter (comparability) |
| **Cadence** | Weekly |

### 3.6 QA agent

| | |
|---|---|
| **Job** | Run tests, Lighthouse, axe, visual diffs; triage failures |
| **Tools** | CI, Playwright, Lighthouse |
| **Output** | Failure report with suspected cause |
| **Guardrail** | Cannot waive a budget breach |
| **Cadence** | Per PR |

### 3.7 Support agent

| | |
|---|---|
| **Job** | Triage inbox, classify (correction, sponsor, bug, press), draft replies |
| **Tools** | Email, issue tracker |
| **Output** | Draft reply + label |
| **Guardrail** | Human sends; corrections require source evidence |
| **Cadence** | Daily |

---

## 4. Review bots

Bots run automatically and post findings on the PR or as a scheduled issue.

| Bot | What it checks | Blocks merge? |
|---|---|---|
| **Boundary bot** | Import direction violations | ✅ |
| **Bundle bot** | Route JS > 150 KB, new dep > 30 KB | ✅ |
| **Lighthouse bot** | Perf < 95, LCP > 2 s, CLS > 0.05 | ✅ |
| **A11y bot** | axe serious/critical | ✅ |
| **Schema bot** | Zod contract tests, migration safety | ✅ |
| **SEO bot** | Duplicate/missing titles, canonical, H1 count, raw-HTML content | ✅ |
| **Link bot** | Dead internal links, 4xx outbound | ✅ (for content pages) |
| **Data bot** | Freshness > 30 days, missing source, range violations | ⚠️ warns, opens issue |
| **Content bot** | Thin pages (< 300 words), duplicate paragraphs, AI-tell phrases | ⚠️ warns |
| **Security bot** | `pnpm audit`, secret scan, header check | ✅ on high/critical |
| **Affiliate bot** | Direct vendor links, missing `rel`, missing disclosure | ✅ |
| **Cost bot** | Monthly spend vs budget, unused services | ⚠️ monthly report |

### Bot output format

```
[BOT] seo-bot — 2 blocking, 3 warnings
BLOCK: /models/foo — duplicate title with /models/bar
WARN:  /free-ai/video — description 182 chars
FIX:   <suggested diff>
```

Bots must be **specific and actionable**. A bot that says "improve SEO" is noise and gets disabled.

---

## 5. Impact assessment

Before any change (human or AI), classify it:

| Dimension | Question | Low | Medium | High |
|---|---|---|---|---|
| **Blast radius** | How many pages/users affected? | 1 page | 1 template | All pages |
| **Reversibility** | Can we undo in < 5 min? | Yes (flag) | Redeploy | Data loss possible |
| **SEO risk** | Does it change URLs, metadata, or rendered content? | No | Metadata | URL/structure |
| **Revenue risk** | Does it touch `/go/`, ads, or sponsors? | No | Placement | Link logic |
| **Data risk** | Does it write/transform data? | Read-only | Additive | Destructive |
| **Legal risk** | Disclosure, privacy, claims? | No | Copy | New data collection |

**Score:** count Highs. 0 = ship. 1 = review + flag. 2+ = ADR + staged rollout + rollback plan.

### Impact levels

| Level | Criteria | Process |
|---|---|---|
| **L0 Trivial** | Copy fix, typo, color token | Direct PR |
| **L1 Standard** | New component, query, page | PR + review bot + human |
| **L2 Significant** | New template, schema field, integration | ADR + flag + staged rollout |
| **L3 Critical** | URL change, auth, payments, data deletion | ADR + backup + manual rollout + monitoring |

---

## 6. Human-in-the-loop gates

| Action | AI allowed | Human required |
|---|---|---|
| Draft content | ✅ | ✅ edit + approve |
| Publish page | ❌ | ✅ |
| Change schema | Propose | ✅ approve |
| Run migration | Generate | ✅ execute + verify |
| Merge PR | ❌ | ✅ |
| Deploy prod | ❌ | ✅ (or auto after green CI) |
| Send email to list | Draft | ✅ send |
| Contact sponsor | Draft | ✅ send |
| Modify free-tier facts | Propose + source | ✅ verify |
| Delete data | ❌ | ✅ with backup |
| Change pricing/offer | Propose | ✅ |

**Rule:** anything a customer, sponsor, or search engine can see requires a human yes.

---

## 7. Context engineering

Agents are only as good as their context. Maintain:

| File | Purpose |
|---|---|
| `AGENTS.md` | Project conventions, commands, guardrails summary |
| `ARCHITECTURE.md` | Folder map, dependency rules, data flow |
| `docs/adr/*` | Why decisions were made |
| `skills/*/SKILL.md` | Reusable procedures |
| `STYLE_GUIDE.md` | Voice, formatting, banned phrases |
| `DATA_SOURCES.md` | Allowed sources, licenses, attribution rules |
| `FEATURE_TEMPLATE.md` | Scaffold + DoD |
| `DEPENDENCIES.md` | Approved deps + weight budget |

**Rule:** if an agent repeatedly makes the same mistake, the fix is a document update, not a longer prompt.

---

## 8. Cost & limits

| Use | Monthly budget | Notes |
|---|---|---|
| Build agent (coding) | $0–20 | Use included quotas first |
| Content drafting | $10–20 | Batch, not per-page chat |
| Research | $0–10 | Web search + manual |
| Embeddings/search | $0 | Postgres FTS until > 10k docs |
| **Total AI spend** | **≤ $30/mo** | Hard cap; review monthly |

Rules:
- No agent runs on a schedule that writes to prod without a human gate.
- Cache/reuse research outputs; don't re-run the same query.
- Prefer structured data over long prompts.
- Kill any automation whose maintenance exceeds its time saved.

---

## 9. Failure modes & mitigations

| Failure | Symptom | Mitigation |
|---|---|---|
| **Hallucinated facts** | Wrong specs/limits | Source requirement + human verify + `as_of` |
| **Generic content** | Pages read the same | Unique data blocks + style guide + edit pass |
| **Silent schema drift** | Ingestion breaks quietly | Contract tests + reject batch + alert |
| **Over-automation** | Bot noise ignored | Max 10 findings, severity-ranked, disable noisy bots |
| **Prompt sprawl** | Inconsistent output | Skills in git, versioned |
| **Context rot** | Agent forgets rules | Short `AGENTS.md`, link to docs |
| **Runaway cost** | Bill spike | Hard caps + monthly review |
| **False confidence** | "Tests pass" but page broken | E2E + visual + raw-HTML checks |

---

## 10. What stays human (permanently)

1. **Editorial judgment** — what deserves to be recommended.
2. **Data verification** — is this free tier actually free?
3. **Sponsor relationships** — trust is personal.
4. **Legal/compliance decisions.**
5. **Final publish.**
6. **Phase gate decisions.**
7. **Anything irreversible.**

AI compresses the work between those decisions. It does not replace them.
