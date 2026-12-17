# FreeRank catalog review

Run `pnpm catalog:review` to refresh the local evidence file at `.local/ingestion/review.json`. The [daily workflow](../.github/workflows/catalog-review.yml) runs this preview at 12:00 UTC once it reaches the default branch and GitHub Actions is enabled. It retains a review artifact for 30 days. It has no database credentials or publication step.

## First review · 17 December 2026 UTC

The [OpenRouter catalog](https://openrouter.ai/api/v1/models) returned 14 routes with all listed prices at zero. The [review manifest](../data/reviewed-models.json) identifies nine draft models. Each draft records the exact Hub ID, revision, license identifier, source URLs and observation times. These are metadata checks. No inference requests were made.

[OpenRouter pricing](https://openrouter.ai/pricing) describes a shared limit of 20 requests per minute and 50 daily. Accounts with at least $10 in credit purchases get 1,000 daily. Failures count and a negative balance blocks access. Never multiply these caps by the number of models. The [service terms](https://openrouter.ai/terms) also describe prepaid credit requirements. Confirm signup and actual access before claiming a no-payment path.

## Model evidence

| Model cards | Review notes |
|---|---|
| [Flint 1.1](https://huggingface.co/RecursiveSI/flint-v1.1), [Gemma 4 26B A4B](https://huggingface.co/google/gemma-4-26B-A4B-it), [Gemma 4 31B](https://huggingface.co/google/gemma-4-31B-it) | [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0) permits commercial use subject to its conditions, including redistribution requirements. |
| [Nemotron 3.5 Super VL](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16), [Lightning](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16), [3 Ultra](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) | [OpenMDW 1.1](https://openmdw.ai/license/1-1/) permits commercial use with conditions on redistribution and notices. |
| [Nemotron 3 Nano Omni](https://huggingface.co/nvidia/Nemotron-3-Nano-Omni-30B-A3B-Reasoning-BF16) | NVIDIA describes commercial use under its [Open Model Agreement](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/). |
| [LFM3 1.7B](https://huggingface.co/LiquidAI/LFM3-1.7B) | Check the annual revenue threshold of $10 million in the [LFM license](https://huggingface.co/LiquidAI/LFM3-1.7B/blob/main/LICENSE) before commercial use. |
| [GLM 5.3](https://huggingface.co/zai-org/GLM-5.3) | The [GLM license](https://huggingface.co/zai-org/GLM-5.3/blob/main/LICENSE) requires security review for certain model-service operators above the stated group revenue threshold. |

Model licenses and hosted-service terms cover different activities. Hosted commercial permission remains unverified for all nine. The daily job checks model-card license identifiers and pricing policy text. It cannot detect every change inside a license document.

## Five exclusions

- [Free Models Router](https://openrouter.ai/openrouter/free) selects among models. Flint Latest and GLM Latest are moving aliases.
- [Toolcall](https://openrouter.ai/scaledown/toolcall:free) and [Toolcall Fast](https://openrouter.ai/scaledown/toolcall-fast:free) lacked stable upstream Hub IDs in the listing feed. Hold both for manual identification.

## Database boundary

Only a separate, explicit staging run can write drafts. It requires a dedicated CATALOG_STAGING_URL and the [observation migration](../db/migrations/0001_tranquil_loki.sql) on that target. It never falls back to the app database. Keep the Neon development database empty.

A changed allowance, missing model, new price, changed identity or license mismatch fails the review. Unrecognized routes stay excluded. Staging inserts unpublished entities and appends at most one observation per entity per UTC day in a transaction. Existing publication flags, scores and editorial records remain untouched. The first isolated PostgreSQL test inserted nine drafts, inserted zero additional observations on retry, and rolled back a conflicting batch.

## Finding more tools and models

Open [the local review](http://localhost:3000/preview) during development. It reads the [manual plan checks](../data/reviewed-tools.json) and the model manifest without querying Neon. Production returns 404. The daily model workflow does not refresh app plans.

Use [Models.dev](https://models.dev/) to discover additional providers and [Ollama](https://ollama.com/library) to find local candidates. Community suggestions and GitHub projects can also supply leads. For each lead, identify the actual access path before adding a draft.

- For an app, check the vendor plan and distinguish recurring free use from a trial. Flag redirects or missing evidence for review.
- For an API, verify the specific model, provider, billing requirements and quota period. Record shared limits once per account.
- For local models, verify downloadable weights, license and hardware needs. Running locally can still cost money.

Recheck every plan before updating the batch date. Keep editorial candidates out of scoring and publishing until access is confirmed.

### Phase 2 discovery queue

Run `pnpm ingest --discover` to refresh [the local discovery queue](http://localhost:3000/preview#discovery). The command needs no keys. Search by model, provider or source. The queue shows a saved snapshot and its observation times. Refreshing the page reads the local file without calling providers.

- [Models.dev JSON](https://models.dev/api.json) supplies provider routes. Both input and output prices must be present and zero. Any nonzero cost, tier or nested price excludes the route. Subscription requirements may still apply.
- [Ollama](https://ollama.com/library) supplies unique family names via library links. These may include cloud models. Check individual tags for local availability.

Counts overlap across providers and families. Never sum these counts to estimate unique free models. Invalid feed data rejects the batch and preserves the last successful `.local/ingestion/discovery.json`. A changed library layout can reduce coverage. Inspect unexpected count changes before relying on a snapshot.

The daily workflow attempts discovery and catalog review independently after tests pass. Each successful output goes into the review artifact. A failed step keeps the run red. Discovery has no staging path. Review each lead against official pricing, identity and license evidence before adding it to a reviewed manifest.

## Editorial review and daily history

1. Run `pnpm ingest --pricing`. Six vendor checks compare visible pricing text with expected free-plan wording. Results include excerpts and UTC timestamps. The daily workflow saves pricing.json and warns on mismatches, redirects and unreadable pages. These checks cannot verify every price, region, feature or signup condition. Check the source manually before changing a plan. A failed check blocks approval.
2. Use [possible duplicates](http://localhost:3000/preview?duplicates=1#discovery) to compare similar provider IDs, reviewed routes and Ollama family names. The comparison ignores namespaces, case, spaces, hyphens, underscores and the free suffix. It preserves version dots. Different publishers can share the same name. Check upstream identity before merging. No records are merged automatically.
3. Use [editorial review](http://localhost:3000/preview) to approve or hold the curated candidates. Decisions stay in local browser storage. A changed model identity or plan excerpt requires a fresh decision. Export approved models to JSON. Tool decisions remain local. This development UI provides no shared authentication or audit trail. The export is an editable selection file, so only trusted operators should run staging.
4. On an explicitly authorized target with the observation migration, set CATALOG_STAGING_URL separately. Run `pnpm catalog:review --stage approved-models.json` to recheck the live feeds and stage the selected identities as unpublished drafts. Never stage the discovery queue or use the empty Neon development branch for testing.
5. For existing published entries, prepare the [full observed scoring batch](20-refactor-roadmap.md#phase-1-and-2-development-checkpoint). Run `pnpm score observations.json` for a preview. The explicit `--snapshot` flag writes to CATALOG_STAGING_URL. The transaction verifies published membership, saves inputs and versioned daily ranks, updates scores and appends catalog totals. The first snapshot treats all entries as additions. Matching retries return zero. Conflicting snapshots for the same UTC date and backdated writes fail. Entity pages show up to 30 days of sourced history. The daily workflow never runs this write command.

The scheduled review targets 12:00 UTC. Production approval accounts, live signal collection for all published entries and scheduled ranking writes remain pending. No Neon write is required for local review.

Shared approvals now have a separate [private editorial desk](23-admin.md). Browser-local preview decisions remain independent.
