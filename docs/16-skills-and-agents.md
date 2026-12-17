# 16 — Skills & Agents (reusable development context)

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09
**Scope:** The reusable instruction layer for humans and AI agents working in this repo.

> Skills load on demand, not into every prompt. A skill that duplicates a doc is a bug: link the doc, add only the procedure.

---

## Active refactor agents

Use the project agents in `.opencode/agents/` by name in OpenCode. For Codex, delegate the same responsibilities using the linked briefs. Give each worker exclusive file ownership and the current milestone. The lead coordinates shared interfaces, reviews diffs and records gate evidence. The broader skill catalog below describes planned tooling.

| Agent | Deliverable |
|---|---|
| [designer](../.opencode/agents/designer.md) | Illustrated shell, accessible category cards and responsive states |
| [catalog](../.opencode/agents/catalog.md) | Validated fixtures, category membership, search and filters |
| [comparison](../.opencode/agents/comparison.md) | Builder, result links and published comparisons |
| [reviewer](../.opencode/agents/reviewer.md) | Independent read-only release review |

## 1. Why this exists

The docs (`01`–`15`) explain *what* and *why*. They are too long to paste into every session. Skills encode the *how* for recurring jobs:

- "Make this component accessible" → `design`
- "Add Hindi" → `translation`
- "Add a data source" → `data-ingestion`
- "Make the page work with no backend" → `msw-mock`
- "Ship a page Google and LLMs can cite" → `seo`
- "Review this before deploy" → `security`
- "What tests does this need?" → `testing`
- "Build a new feature slice" → `feature`

Each skill is short (≤ 120 lines), imperative, and points at the canonical doc for depth.

---

## 2. Layout

```text
repo/
├── AGENTS.md                      # project rules (from templates/AGENTS.md)
└── .opencode/
    ├── skills/
    │   ├── design/SKILL.md        # ID: design
    │   ├── translation/SKILL.md   # ID: translation
    │   ├── data-ingestion/SKILL.md
    │   ├── msw-mock/SKILL.md
    │   ├── seo/SKILL.md
    │   ├── security/SKILL.md
    │   ├── testing/SKILL.md
    │   └── feature/SKILL.md
    └── agents/
        ├── designer.md            # ID: designer
        ├── translator.md
        ├── data-engineer.md
        └── reviewer.md
```

**IDs come from paths, not frontmatter.** `.opencode/skills/design/SKILL.md` → `design`. Keep the folder and frontmatter `name` aligned anyway; it avoids confusion.

---

## 3. Skill catalog

| ID | Use when | Phase | Canonical doc |
|---|---|---|---|
| `design` | Any component, page, style, or a11y change | 0+ | `15-design-system.md` |
| `translation` | Adding/updating a locale, strings, hreflang | 4+ | `06-global-reach.md` §5, `15` §10 |
| `data-ingestion` | New source, field, normalization, snapshot | 2+ | `09` §5–§7, `10` |
| `msw-mock` | New endpoint, fixture, scenario, no-backend dev | 0+ | `10-msw-mock-first.md` |
| `seo` | New page template, metadata, JSON-LD, thin pages | 1+ | `09` §6, `04` §5 |
| `security` | New route, external URL, auth, headers, deploy | 0+ | `13-security-threat-model.md` |
| `testing` | Any change; deciding what to test | 0+ | `09` §13, `10` §14 |
| `feature` | Scaffolding a vertical slice end to end | 2+ | `04` §8, `09` §3 |

---

## 4. Agent catalog

| ID | Mode | Job | Read-only |
|---|---|---|---|
| `designer` | subagent | Implement UI against the design system | No |
| `translator` | subagent | Add locales with parity + review gates | No |
| `data-engineer` | subagent | Adapters, scoring, snapshots | No |
| `reviewer` | subagent | Audit a diff against guardrails/security/a11y/SEO | **Yes** |

Agents are thin: they set scope and constraints, then load the matching skill. They do not restate the docs.

**Invocation:**

```text
Use the designer subagent to rebuild the comparison table for mobile.
Use the reviewer subagent on the current diff.
```

Or load a skill directly: `@design`, `@translation`.

---

## 5. How to add a skill

1. Create `.opencode/skills/<id>/SKILL.md` (kebab-case ID).
2. Frontmatter: `name` (display) + `description` (the trigger — this is what the model sees).
3. Write **procedure**, not theory: numbered steps, tables, checklists.
4. Link the canonical doc section instead of copying it.
5. Add `references/` only if the skill needs a long artifact (policy, schema, example).
6. Test it: ask an agent to do the task *without naming the skill*; it should be discovered. If not, the description is wrong.
7. Add the row to §3.

**Template:**

```markdown
---
name: Human Name
description: One sentence starting with a verb; name the trigger and the output.
---

## Read first
- `doc.md` §N

## Rules
| Rule | Check |
|---|---|

## Workflow
1. …

## Done when
- [ ] …
```

---

## 6. Quality bar

- **One skill = one job.** If it needs "and", split it.
- **Description is a trigger**, not a summary: "Use when adding a locale…" beats "Translation information".
- **≤ 120 lines.** Beyond that, move detail to `references/`.
- **Imperative.** "Do X", not "X is important".
- **No secrets, no vendor keys, no personal data.**
- **No duplication.** If the doc changes, the skill links still work; if the skill copied it, the skill rots.
- **Every skill ends with a checklist** a reviewer can run.
- **No skill may weaken a guardrail.** `04-guardrails.md` §11 wins over any skill.

---

## 7. Maintenance

- Review the pack at every phase gate (`02` §3).
- Delete skills that no longer match the code; a stale skill is worse than none.
- Version skills in git with the code they describe.
- When a skill causes a bad output twice, fix the skill — not the prompt.

---

## 8. Install into the repo

```bash
mkdir -p .opencode
cp -R /Users/Mohan/.opencode/plan/skills .opencode/
cp -R /Users/Mohan/.opencode/plan/agents .opencode/
```

Or run the full sync (docs + skills + agents + verify):

```bash
bash /Users/Mohan/.opencode/plan/sync-docs.sh
```

---

## 9. Phase fit

| Phase | Skills that matter most |
|---|---|
| 0 | `feature`, `msw-mock`, `security`, `testing` |
| 1 | `design`, `seo`, `msw-mock` |
| 2 | `data-ingestion`, `testing`, `seo`, `design` |
| 3 | `seo`, `feature`, `design` |
| 4 | `translation`, `seo`, `security` |
| 5–6 | `translation`, `security`, `feature` |

The pack is intentionally front-loaded: the skills needed for Sessions 1–4 already exist.
