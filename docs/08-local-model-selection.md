# 08 — Local Model Selection Guide

**Status:** Draft v1 · **Author:** Mohanraj Venkatachalam · **Last updated:** 2026-12-09

Which local model to use for which task — coding, refactoring, UI work, design critique, writing, data extraction — and what context to feed it. Written for a single developer running models locally through Ollama / LM Studio / llama.cpp.

---

## 0. Naming check (read first)

You mentioned **"Lightning 30B"**. As of December 2026 there is no widely published local model under that exact name. The 30B model people usually mean is:

- **Qwen3-Coder-30B-A3B-Instruct** — 30.5B total, 3.3B active (MoE), 256K context, ~19 GB at Q4, Apache 2.0.

If your "Lightning 30B" is a specific fine-tune or a private tag, tell me the exact Ollama/HF name and I'll add its profile. Everything below uses **verified public models**; treat names as examples and confirm the current tag before downloading.

> **Model landscape changes monthly.** This document gives the *decision framework* plus a snapshot. Re-check tags and benchmarks quarterly.

---

## 1. The core rule

> **Pick the model by the shape of the task, not by the leaderboard.**

Three task shapes need three different strengths:

| Task shape | What matters most | Wrong choice looks like |
|---|---|---|
| **Generate** (new component, new file, copy) | Instruction following + style/taste + knowledge of your stack | A reasoning model that writes 800 tokens of deliberation, then a generic purple gradient |
| **Transform** (refactor, fix, migrate) | Long context + precise edits + tool use + not breaking things | A fast autocomplete model that rewrites half the file |
| **Judge** (review, architecture, design critique) | Reasoning depth + ability to hold constraints | A coder model that just says "looks good" |

The most common mistake is using **one model for all three**. The second most common is using a **bigger model than the task needs** and paying for it in latency.

---

## 2. Hardware tiers — what actually fits

Sizes below are Q4_K_M weights. Add **2–4 GB** for runtime + KV cache at 16K context; long context can add 10–20 GB more.

| Tier | Usable memory | Models that fit comfortably | Realistic context |
|---|---|---|---|
| **A — Entry** | 8 GB VRAM | Gemma 4 12B (7.7 GB), MiMo-V2.6 9B (6.6–8.7 GB), Qwen2.5-Coder 7B | 8–16K |
| **B — Mid** | 12 GB VRAM | Qwen2.5-Coder 14B, Gemma 4 12B, gpt-oss 20B (tight) | 8–16K |
| **C — Sweet spot** | 16 GB VRAM | gpt-oss 20B (14 GB), Devstral Small 2 (partial offload), Qwen3-Coder 30B (partial) | 8–16K |
| **D — Recommended** | 24 GB VRAM | **Qwen3-Coder 30B (19 GB)**, **Devstral Small 2 (15 GB)**, Qwen3.8 27B (18 GB), Gemma 4 31B | 16–32K |
| **E — Mac unified** | 32 GB RAM | 24–27B class (use MLX builds) | 16–32K |
| **F — Workstation** | 48–64 GB | Qwen3-Coder-Next 80B-A3B (52 GB Q4), gpt-oss-120b | 32–64K |
| **G — Prosumer** | 96 GB+ | Everything, including 120B class | 64–128K |

### The memory formula

```
max_context ≈ (VRAM − weights − 2 GB overhead) ÷ KV_cache_per_token
```

Practical consequences:

- A 30B at Q4 on a 24 GB card leaves ~3–5 GB for context → **16–32K realistic**, not the advertised 256K.
- Devstral at 128K context needs an estimated **~21 GB of KV cache** on top of weights — a laptop cannot do that smoothly.
- MoE models (30B-A3B, 80B-A3B) still need the **full weight file in memory**; "3.3B active" is speed, not size.

### Speed expectations

| Setup | 30B-A3B | 24B dense | 20B MoE |
|---|---|---|---|
| RTX 4090 (24 GB) | 35–60 t/s | ~40 t/s | fast |
| RTX 5080 (16 GB) | ~6–10 t/s (offload) | ~8 t/s (offload) | 178–190 t/s |
| Mac 32 GB (MLX) | 15–25 t/s | 15–20 t/s | 20–30 t/s |
| CPU-only | 3–5 t/s | 3–5 t/s | 5–8 t/s |

**Rule of thumb:** below ~15 t/s, agent loops become painful. Below ~8 t/s, use the model only for batch work, not interactive editing.

---

## 3. The model roster

| Model | Params | Context | Q4 size | License | Strength | Weakness |
|---|---|---|---|---|---|---|
| **Qwen3-Coder 30B-A3B** | 30.5B / 3.3B active | 256K | 19 GB | Apache 2.0 | Best speed-to-quality coder; multi-file edits; tool calling | No thinking mode; weaker at ambiguous specs; v3-era Tailwind habits |
| **Devstral Small 2** | 24B dense | 256K | 15 GB | Apache 2.0 | Purpose-built agent: repo exploration, multi-file refactor, image input | Dense → slower; weaker on isolated algorithm puzzles |
| **gpt-oss 20B** | 21B / 3.6B active | 128K | 14 GB | Apache 2.0 | Reasoning + debugging on 16 GB; very fast; strong all-rounder | Less "design taste"; 128K cap |
| **Qwen3.8 27B** | 27B dense | 262K | 18 GB | Apache 2.0 | Strong generalist; good UI/layout reasoning; thinking mode | Slower; can over-think simple edits |
| **Gemma 4 12B** | 12B dense | 256K | ~8 GB | Apache 2.0 | Fits 8–12 GB; fast; good at explain/autocomplete | Weak agent; weak long-horizon |
| **Gemma 4 31B** | 30.7B dense | 256K | 19 GB | Apache 2.0 | Alternative to Qwen on 24 GB; good prose | Slower; less code-specialized |
| **Qwen2.5-Coder 14B** | 14B dense | 32K | ~9 GB | Apache 2.0 | Reliable mid-range; FIM completion | Older; 32K context |
| **Qwen2.5-Coder 7B** | 7B dense | 32K | ~5 GB | Apache 2.0 | Fast autocomplete, cheap | Weak multi-file |
| **Qwen3-Coder-Next** | 80B / 3B active | 256K | 52 GB | Apache 2.0 | 70.6 SWE-bench; long agent runs | Needs 64 GB+ |
| **MiMo-V2.6 9B** | 9B | 256K | 6.6–8.7 GB | check | Small machines, screenshots | Limited code depth |
| **Qwen3-VL (4B/8B) frontend fine-tunes** | 4B / 8B | — | 2.4–4.7 GB | Apache 2.0 | Screenshot → component; design critique | Narrow; verify quality yourself |

**Embeddings (for search/RAG):** `nomic-embed-text` or `bge-m3` — small, fast, good enough for a local docs index.

> **Verified benchmark snapshots (Aug–Nov 2026, third-party):**
> - gpt-oss 20B: 8/8 coding tasks on 16 GB; 84.8% pass on 507 hidden tests; 13 GB memory.
> - Qwen3.8 27B: 84.8% on the same 507 tasks; 19.1 GiB; slower.
> - Qwen3-Coder 30B: 81.9%; fastest (2.2 s/task); 260 J/task.
> - Devstral Small 2: 65.8–68% SWE-bench Verified (vendor-reported); best agent behavior on a single 24 GB GPU.
> - Qwen3-Coder-Next: 70.6 SWE-bench Verified.
>
> These are small, vendor-adjacent samples — not universal truth. Run your own 5-task eval (see §9).

---

## 4. Task → model matrix (the main table)

### 4.1 Engineering

| Task | First choice | Fallback | Why | Context to provide |
|---|---|---|---|---|
| **Single-file feature** | Qwen3-Coder 30B | gpt-oss 20B | Fast, follows patterns, cheap | File + types + 1 similar component |
| **Multi-file refactor** | **Devstral Small 2** | Qwen3-Coder 30B (32K) | Agentic, tool use, repo-scale edits | Call graph, tests, invariants, "do not change X" |
| **Bug fix from stack trace** | gpt-oss 20B | Qwen3.8 27B | Reasoning over evidence | Trace + relevant file + recent diff + repro command |
| **New module / architecture** | Qwen3.8 27B (thinking) | gpt-oss 20B | Needs planning, not speed | Constraints, interfaces, data model, non-goals |
| **Test generation** | Qwen3-Coder 30B | Devstral | Pattern-following | Source + existing test style + edge cases |
| **Code review** | Qwen3.8 27B or gpt-oss 20B | Devstral | Judgment + breadth | Diff + guardrails doc + "find, don't fix" |
| **SQL / query writing** | Qwen3-Coder 30B | gpt-oss 20B | Strong on structured syntax | Schema DDL + example queries + dialect |
| **Regex** | gpt-oss 20B | Qwen3-Coder | Reasoning | 5 positive + 5 negative examples |
| **Migration / codemod** | Devstral Small 2 | Qwen3-Coder | Multi-file consistency | Before/after examples + list of files |
| **Commit message / changelog** | Gemma 4 12B | Qwen3-Coder | Cheap, good prose | Diff summary + convention |
| **Docs / README** | Gemma 4 31B or Qwen3.8 27B | Gemma 4 12B | Prose quality | Audience + existing docs + outline |

### 4.2 UI / design

| Task | First choice | Fallback | Why | Context to provide |
|---|---|---|---|---|
| **New component from scratch** | Qwen3.8 27B | Qwen3-Coder 30B | Better layout/spacing reasoning | Design tokens + 2 reference components + screenshot |
| **Redesign existing component** | **Qwen3.8 27B** | Devstral (with screenshot) | Needs to *see* current state and preserve API | Current code + screenshot + "keep props API" + tokens |
| **Design-system-constrained build** | Qwen3-Coder 30B | Qwen3.8 27B | Follows component inventory | `DESIGN.md` + component list + Tailwind version |
| **Screenshot / Figma → code** | Qwen3-VL 8B fine-tune or Devstral (image input) | Qwen3.8 27B (vision) | Visual grounding | Image + viewport width + component map |
| **CSS/Tailwind polish** | Qwen3-Coder 30B | Gemma 4 12B | Fast, syntax-heavy | Before/after intent + token list |
| **Accessibility audit** | Qwen3.8 27B | gpt-oss 20B | Judgment + checklist | Rendered HTML + WCAG target |
| **Design critique** | Qwen3.8 27B (vision) | Cloud model | Taste is the bottleneck locally | Screenshot + brand constraints + target user |
| **Copy / microcopy** | Gemma 4 31B | Qwen3.8 27B | Prose quality | Voice guide + 3 examples |

### 4.3 Content / data (for FreeModelIndex itself)

| Task | First choice | Fallback | Why |
|---|---|---|---|
| Entity page draft | Gemma 4 31B | Qwen3.8 27B | Long-form prose, follows template |
| Data extraction from HTML | Qwen3-Coder 30B | gpt-oss 20B | Structured output, JSON reliability |
| Normalize free-tier facts | gpt-oss 20B | Qwen3.8 27B | Reasoning over messy text |
| SEO metadata | Gemma 4 12B | Qwen3-Coder | Cheap, short output |
| Compare-page copy | Qwen3.8 27B | Gemma 4 31B | Needs both facts and prose |
| Translation (later) | Qwen3.8 27B | Gemma 4 31B | Multilingual strength (verify) |

---

## 5. Context packaging (this matters more than the model)

A good model with bad context loses to a mediocre model with good context. Package context per task type.

### 5.1 Always include (`AGENTS.md` / `.clinerules`)

```md
# Project: FreeModelIndex
Stack: Next.js 16 App Router, TypeScript, Tailwind v4, HeroUI v3, Drizzle, Neon
Rules:
- Server Components by default; "use client" only in leaves.
- No SQL outside features/*/queries.ts.
- Use design tokens; never hardcode hex.
- Tailwind v4 syntax only (no v3 shadow-sm / focus:outline-none habits).
- HeroUI v3 API only — do not invent v2 props.
- Outbound links go through /go/[offerId].
```

### 5.2 Design system context (`DESIGN.md`)

```md
# Design tokens
Colors: bg #0B0D10, surface #12151A, text #E6E8EB, muted #8B929C, accent #6EE7B7
Type: Inter, scale 12/14/16/20/24/32/48, weights 400/500/600
Spacing: 4px base, radii 8/12/16, shadows none (use borders)
Components: Button, Card, Badge, Input, Tabs, Drawer, Table (custom)
Do not: gradients, purple, emoji icons, >2 font weights per view
```

### 5.3 Code task context (the "slice")

| Include | Exclude |
|---|---|
| The file to change | Whole repo |
| Its direct imports/types | Unrelated modules |
| One similar implementation | Every similar implementation |
| The test command | Full CI config |
| The error/trace | Full logs |

**Rule:** if the model doesn't need it to compile the change, don't send it. Context is a budget, not a dump.

### 5.4 Refactor context

```
Goal: <one sentence>
Invariants: <what must not change>
Files: <explicit list>
Tests: <command that must pass>
Done when: <observable condition>
```

### 5.5 Version-drift warning (real problem)

Models trained before Tailwind v4 and HeroUI v3 will:

- Use `shadow-sm` where v4 means `shadow-xs`.
- Use `focus:outline-none` instead of `outline-hidden`.
- Invent HeroUI v2 props (`isOpen`, `onOpenChange`) that don't exist in v3.
- Import `@heroui/theme` patterns that changed.

**Mitigation:** paste the relevant docs snippet + 1 working example into context. Never rely on the model's memory for a library released after its cutoff.

---

## 6. Prompt patterns by task

### Generate (component)
```
Build <component> for <page>.
Constraints: <tokens>, <a11y>, <responsive behavior>.
Match the structure of <reference component>.
Output: one file, no explanation.
```

### Transform (refactor)
```
Refactor <file> to <goal>.
Do not change: <public API, behavior, copy>.
Preserve: <patterns>.
Run: <test command>. If it fails, fix and retry once.
Output: full file + a 3-line summary of changes.
```

### Judge (review)
```
Review this diff against <guardrails>.
Find: correctness, perf, a11y, SEO, security.
Do not rewrite. List findings by severity with file:line.
If nothing is wrong, say "no findings".
```

### Critique (design)
```
Critique this UI screenshot for <audience>.
Score 1–10 on hierarchy, spacing, contrast, density, brand fit.
Give 3 specific fixes, each with a token/class.
Do not redesign from scratch.
```

**Anti-pattern:** "make it look better". Always name the dimension and the constraint.

---

## 7. Routing setup

### 7.1 Manual routing (recommended at first)

Keep a small table on your desk (or in `MODELS.md`) and switch per task. One command in Ollama:

```bash
ollama run qwen3-coder:30b     # code generation / edits
ollama run devstral-small-2    # multi-file agent work
ollama run gpt-oss:20b         # debugging / reasoning
ollama run qwen3.8:27b         # UI, architecture, critique
ollama run gemma4:12b          # cheap prose, autocomplete
```

### 7.2 Agent-level routing (OpenCode)

Configure different models per agent so the harness picks the right one:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "ollama": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "Ollama",
      "options": { "baseURL": "http://localhost:11434/v1" },
      "models": {
        "qwen3-coder:30b": {},
        "devstral-small-2": {},
        "gpt-oss:20b": {},
        "qwen3.8:27b": {}
      }
    }
  },
  "agent": {
    "build": { "model": "ollama/qwen3-coder:30b" },
    "plan":  { "model": "ollama/qwen3.8:27b" },
    "review": { "model": "ollama/gpt-oss:20b" }
  }
}
```

Check current OpenCode docs for exact schema — agent keys and provider syntax change.

### 7.3 When to add a router

Only after you've logged ~50 tasks. Then you'll know the real split. A router without data is just a guess with extra code.

---

## 8. Decision trees

### "I need to write code"

```
Is it one file and well-specified?
├── Yes → Qwen3-Coder 30B
└── No
    ├── Does it span >3 files or need tools? → Devstral Small 2
    ├── Is the spec ambiguous / architectural? → Qwen3.8 27B (thinking)
    └── Is it mostly debugging? → gpt-oss 20B
```

### "I need UI work"

```
Do you have a screenshot/reference?
├── Yes → Qwen3.8 27B (vision) or Devstral (vision)
└── No
    ├── New visual direction? → Qwen3.8 27B (accept it's a draft)
    ├── Inside existing system? → Qwen3-Coder 30B + DESIGN.md
    └── Tiny polish? → Gemma 4 12B
```

### "I need a judgment"

```
Is it code correctness? → gpt-oss 20B
Is it design/taste? → Qwen3.8 27B
Is it product/strategy? → Qwen3.8 27B (thinking) + your own notes
```

---

## 9. Build your own 5-task eval (do this once)

Public benchmarks won't tell you which model fits *your* codebase. Spend 90 minutes:

1. Pick 5 real tasks from your backlog:
   - one single-file feature
   - one multi-file refactor
   - one bug fix
   - one component redesign
   - one review
2. Write the same prompt + context for each model.
3. Score 0–3: compiles / tests pass / follows tokens / would merge with light edits.
4. Record tokens/sec and wall time.
5. Pick the winner per task type. Re-run quarterly.

Store results in `docs/model-eval.md`. This beats every leaderboard.

---

## 10. Anti-patterns

| Anti-pattern | Why it hurts | Fix |
|---|---|---|
| One model for everything | Mediocre at half the tasks | Route by shape (§4) |
| Max context always | KV cache kills speed; quality degrades | 16–32K, slice files |
| Sending the whole repo | Noise, cost, lost focus | Explicit file list |
| Trusting library memory | Hallucinated APIs (HeroUI v3, Tailwind v4) | Paste docs + example |
| "Make it better" prompts | Unbounded, unreviewable output | Name the dimension |
| Using a reasoning model for autocomplete | Latency | Small model for small tasks |
| Using a 7B for architecture | Shallow plans | 27B+ for judgment |
| Ignoring quantization | Q2/Q3 quality collapse | Q4_K_M or better |
| No eval | Vibes-based tooling | 5-task eval (§9) |
| Local-only for visual direction | Local taste is still behind frontier | Draft locally, finalize with one cloud pass if needed |

---

## 11. Cheat sheet

```
CODE
  edit one file ............ Qwen3-Coder 30B
  refactor many files ...... Devstral Small 2
  debug from trace ......... gpt-oss 20B
  architecture ............ Qwen3.8 27B (thinking)
  tests ................... Qwen3-Coder 30B
  review .................. gpt-oss 20B / Qwen3.8 27B
  SQL / regex ............. Qwen3-Coder 30B / gpt-oss 20B

UI
  new component ........... Qwen3.8 27B
  redesign ................ Qwen3.8 27B + screenshot + tokens
  inside design system .... Qwen3-Coder 30B + DESIGN.md
  screenshot -> code ...... Qwen3-VL 8B / Devstral
  polish .................. Qwen3-Coder 30B
  critique ................ Qwen3.8 27B (vision)

WRITING
  long-form ............... Gemma 4 31B
  short copy .............. Gemma 4 12B
  structured extraction ... Qwen3-Coder 30B (JSON mode)

HARDWARE FLOOR
  8 GB .................... Gemma 4 12B / MiMo 9B
  16 GB ................... gpt-oss 20B
  24 GB ................... Qwen3-Coder 30B / Devstral Small 2
  64 GB+ .................. Qwen3-Coder-Next
```

---

## 12. Product tie-in (optional, Phase 4+)

This matrix is also a **public page** worth building: *"Which local model for which task — tested on real hardware."*

Why it fits FreeModelIndex:

- It's the same data problem you're already solving (model specs + free/local status).
- It's high-intent: people search "best local model for coding 2026" constantly.
- It's AEO-friendly: a dated, quantified comparison table is exactly what answer engines cite.
- It creates a natural bridge to your entity pages (`/models/qwen3-coder-30b`).

Don't build it before Phase 3 — but keep the eval data from §9, because that becomes the page's moat.
