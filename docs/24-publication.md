# Phase 2B · Publishing from the editorial desk

Open [the admin dashboard](http://localhost:3000/admin) with a verified administrator account. The desk uses the existing Phase 2A tables. No additional migration is required. Use DATA_MODE=db for a public catalog backed by the same database. The development preview at /preview uses browser storage and cannot approve a shared item.

## Review a listing

1. Start with Review queue or choose New listing. Discovery opens a model draft with the name, provider, suggested slugs and known website. Confirm provider identity, hosting type, category, source, description and limits. Use the exact existing provider slug, name and hosting type when reusing a provider.
2. Save a manual draft. For curated candidates, the reviewed manifest supplies the starting record. Monitored sources and provider identities stay fixed. Update the source manifest and rerun the checks when those facts change.
3. Inspect the official pricing or license evidence. Pricing monitor shows the saved text and UTC observation time. A missing, unreadable, redirected or changed plan blocks approval for monitored tools. Refresh with `pnpm ingest --pricing`. Refresh model evidence with `pnpm catalog:review`. Model candidates come from the reviewed manifest and require a human check of current availability and rights.
4. Select eligible pending rows on one page and choose **Approve selected**, or approve a single row. A stale or ineligible selection cancels the entire batch. Held entries require individual reconsideration.
5. On an approved row, check **I verified the free offer** and select **Publish**. Each submission publishes a single listing. Publication updates the public directory, category and detail route. No score is generated. Rankings depend on separate sourced daily snapshots.
6. Use Published → View to inspect the result. Use Unpublish to withdraw a listing. A withdrawn listing returns to Pending. Editing also clears approval. Archive hides an unpublished item from the queue and Restore returns it to Pending. The slug remains reserved. The public detail URL returns 404 while unpublished.

The audit log displays the 30 latest actions with administrator and UTC time. Older events remain in PostgreSQL. Shared decisions are scoped to the reviewed identity. A changed monitored plan can return to review. A change in evidence does not automatically withdraw a live entry. Check Pricing monitor and explicitly unpublish it when necessary.

## Operational boundaries

- Approval and publication are distinct server actions within the same workflow. The server checks role, evidence eligibility, current state and revision on every submission.
- The dashboard writes draft metadata and editorial events only after a user action. Production publishing requires an explicit administrator confirmation. The public list excludes private entities and their exclusive providers.
- Ranking history shows existing snapshots for published listings. Scheduled scoring and paid placement are outside Phase 2B.
- Database contract tests use a disposable fixture target with `pnpm test:db`. Never point fixture tests at a live catalog.

## Import a discovery lead

1. Open [Discovery](http://localhost:3000/admin?view=discovery). Search by model, provider or source. Inspect possible duplicates. A matching imported route links back to its existing listing, including archived records.
2. Choose **Draft**. Check the feed name, route and UTC observation time against the provider’s documentation. Choose the category and hosting explicitly. Fill in missing URLs, verified free-plan details and any applicable license. A zero-cost listing may require a subscription. An Ollama family may contain cloud-only tags.
3. Choose **Save draft**. The server checks the original snapshot again. If it changed, reopen Discovery to review the latest evidence. A successful save stores the private entity, discovery observation and creation event together. The original feed evidence stays attached after edits. A renamed duplicate of an imported route is rejected.
4. Follow the normal approval and publication steps. Discovery saves no scores or rankings.

Discovery uses the latest [shared refresh evidence](25-refresh.md) in database mode, with the local file from `pnpm ingest --discover` as a fallback. Existing imported drafts retain their evidence in PostgreSQL.
