# Private editorial desk

[Open the local desk](http://localhost:3000/admin). Missing credentials leave the desk locked. Public browsing and the development-only [local preview](http://localhost:3000/preview) still work. Preview decisions stay in the browser. They cannot change shared decisions.

## Configuration

1. Choose a dedicated local PostgreSQL database for testing. Set DATABASE_URL and DATABASE_URL_UNPOOLED to the same target. Confirm the target before running `pnpm db:migrate`, which applies every pending migration. The [admin migration](../db/migrations/0002_lucky_absorbing_man.sql) creates five new tables. It inserts no catalog records.
2. Register a Google OAuth web client following the [Better Auth Google guide](https://better-auth.com/docs/authentication/google). For localhost, use the exact redirect URI `http://localhost:3000/api/auth/callback/google`. For the planned domain, use `https://freerank.dev/api/auth/callback/google`. Keep development and production credentials separate.
3. Configure the server variables in [.env.example](../.env.example) through the local ignored environment file or the deployment secret store. BETTER_AUTH_URL is the exact site origin without a trailing slash. BETTER_AUTH_SECRET should be independently generated from at least 32 random bytes. Supply GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Keep credentials out of client bundles, logs and chat.
4. Set ADMIN_EMAILS to comma-separated verified Google addresses of editors. ADMIN_VIEWER_EMAILS grants optional read-only access. Addresses match exactly after trimming and lowercasing. An address on both lists gets administrator access. Restart the server after changing configuration. Removing an address from both lists blocks future requests after reload. Revoke active sessions before reassigning accounts.
5. Open /admin and sign in. Test a viewer separately. Check the recent decisions and sign out. The server validates the session and role on each protected request and write. Sessions have an eight-hour lifetime. The only public OAuth handler is the Google callback. Sign-in and sign-out use Next.js server actions.

## Review behavior

Administrators can mark curated candidates Pending, Held or Approved. Tool approvals require a matching saved pricing check and a reviewed plan. Run `pnpm ingest --pricing` locally to generate the ignored pricing snapshot. The scheduled artifact is separate from deployed application storage. Environments without the snapshot keep tool approvals disabled. Model approvals refer to reviewed identities. A changed model record or plan excerpt starts a new review.

Each change appends the decision, candidate fingerprint, name, prior revision, actor ID and UTC timestamp to PostgreSQL. The desk shows the latest 30 events and joins the actor’s current email. A unique predecessor prevents concurrent edits from overwriting a decision. Refresh to see other editors’ changes. Approval alone leaves listings private. See the [Phase 2B publishing workflow](24-publication.md) for explicit publication. Local preview exports remain independent.

## Verification

The isolated fixture database supports `pnpm test:db` after the fixture setup in the README. The editorial contract rolls back its test rows. The anonymous admin smoke test runs with `pnpm test:e2e e2e/admin.spec.ts`. Live Google consent requires real credentials. Keep test session helpers outside the application.

## Scout

Open [Scout](http://localhost:3000/admin?view=assistant) as an administrator. Choose **Check tools**, **Check models** or **Explain skips**. The prompt box recognizes those topics locally. It does not use xAI or send drafts to another service. Typing a command only changes the preview.

The refresh worker writes verified candidate fingerprints into the existing run summary. Deploy the updated worker before expecting eligible listings. Older summaries cannot authorize approval. The latest run must have completed with status success or empty within 36 hours. Empty means the job had no ranking inputs. The individual checks must still pass.

- A curated tool needs reviewed free access, a matching pricing check and no pricing alert for that tool in the run. A page-text check cannot prove account-level access.
- A curated model needs a successful review of the free route, identity, hosted limits and license. Commercial rights still need manual checking.
- Scout skips saved drafts, past decisions with the same name, possible duplicate names, stale evidence and non-pending listings.

**Auto-approve** rechecks up to 20 displayed candidates in one transaction. A changed batch or refresh cancels the request. Approvals appear under the initiating administrator in the audit log. Publication remains a separate, individual decision. No unattended approval job runs.

### Optional Gemini questions

Set AI_PROVIDER=gemini and GEMINI_API_KEY in the ignored .env.local file for development. Restart the server after changing credentials. Leave the key empty to use only local review. Never put the key in a NEXT_PUBLIC variable or a chat message.

**Ask Gemini** sends the submitted question and up to 20 published names, kinds, descriptions and license labels to Gemini 3.1 Flash-Lite. Keep personal details, private drafts and secrets out of questions. Each question is independent. The assistant has no tools for live verification or writes. Verify its suggestions against primary sources before editing. The existing Scout review commands and approval checks run locally.

Requests have a 15-second timeout and a five-second cooldown per server process. The cooldown is shared across administrators in that process and does not enforce a billing cap. Check the Gemini project's quota and billing separately. If access fails, use the private review queue.

## Phase 3A monetization

Open [Monetization](http://localhost:3000/admin?view=monetization) as an administrator. The preview only changes the URL. The estimator uses your inputs for monthly pageviews with ads, page RPM in USD and monthly costs. Gross revenue equals pageviews × RPM / 1,000. Break-even views round up to the next whole view. No live revenue or analytics are imported.

AdSense and direct sponsors use one labeled placement after the category grid on each populated page selected in `ADS_PLACEMENTS` (home, categories or both). Use one provider at a time. The preview cannot buy ads, generate impressions or change public settings. Microsoft, Media.net and Amazon currently support seller declarations only. Keep ranking and scoring independent of payments.

### Direct sponsorship

After commercial hosting and sponsorship approval, use `ADS_PROVIDER=direct` and set ADS_OFFER_ID to an active sponsor with an allowlisted HTTPS destination. Set ADS_ENABLED=true to deliver. Direct clicks use /go. Invalid or missing offers render nothing.

### Google AdSense

1. Set ADS_PROVIDER=adsense and ADSENSE_CLIENT_ID to the public ca-pub identifier from Google. Set ADSENSE_VERIFY=true and leave ADS_ENABLED=false. Deploy and check https://freerank.dev/ads.txt before requesting review. The consent-gated AdSense code snippet is included on public pages while verification is enabled. Confirm that the seller record matches the account. Without any valid records the endpoint returns 404. See [Google’s site verification guide](https://support.google.com/adsense/answer/7584263?hl=en).
2. Keep Auto ads off. Create a responsive display unit for each selected placement and set ADSENSE_HOME_SLOT and/or ADSENSE_CATEGORIES_SLOT to the corresponding 10-digit IDs. The dashboard checks configuration, without contacting Google to verify account approval.
3. Connect a consent manager before activation. Follow [Google’s consent requirements](https://support.google.com/adsense/answer/13554116?hl=en). The repository does not include a consent vendor. In its initial callback and on every change, set window.freeRankAdsAllowed to the boolean decision for Google advertising, then dispatch a freerank:ads-consent event on window. This signal is internal to FreeRank. The consent manager must also provide Google's required signals. Do not infer consent from the environment. Missing consent suppresses the unit. Withdrawal unmounts it. A script already downloaded stays in memory until a full reload.
4. Once Google approves the site and hosting supports commercial use, set ADSENSE_APPROVED=true and ADS_ENABLED=true and redeploy. Delivery requires production, database mode without fixtures, the https://www.freerank.dev or https://freerank.dev origin and visitor permission. AdSense manages its own creatives and clicks.
5. To pause either provider, set ADS_ENABLED=false and redeploy. Seller verification remains independent. To withdraw the Google record, also disable ADSENSE_VERIFY.

### Other networks

Leave ADS_PROVIDER=adsense while Google reviews the site. Alternative delivery is opt-in, using the same production, page selection and consent requirements. When switching networks the app stops including the Google loader and its automatic seller row. Check the resulting /ads.txt before launch.

- [Carbon Ads](https://www.carbonads.net/join) starts at 10,000 monthly pageviews. Review its [exclusive placement requirements](https://www.carbonads.net/placement-policy). Use ADS_PROVIDER=carbon, CARBON_APPROVED=true and CARBON_SCRIPT_URL with the exact public HTTPS Carbon Cover script URL from your dashboard. The loader accepts only cdn.carbonads.com/carbon.js with serve, placement and format=cover. If Carbon issues another format, leave delivery off until the integration matches.
- [EthicalAds](https://www.ethicalads.io/publishers/faq/) normally requires 50,000 monthly pageviews. Use ADS_PROVIDER=ethical and set ETHICALADS_PUBLISHER to the assigned public ID. Set ETHICALADS_APPROVED=true when authorized to run the client. Follow the [publisher guide](https://www.ethicalads.io/publisher-guide/) to request paid placement review. An enabled client does not imply paid approval.

Each developer network uses a single desktop placement above the directory introduction. Verify the approved creative at desktop sizes. Mobile placements are disabled. No script is requested before the consent manager allows advertising. Turning ADS_ENABLED off stops new placements after redeployment.

### Additional sellers

Use ADS_TXT_EXTRA only for publisher-issued, public seller records such as [Media.net entries](https://www.media.net/ads/adstxt/). Keep the current ADS_PROVIDER to add records without switching delivery. Separate up to 100 rows with semicolons or newlines. Use one ad system domain, seller ID, DIRECT or RESELLER and optional certification ID per row. A malformed batch is ignored in full. The automatic Google record remains independent. Inspect the live file after deployment. Never paste dashboard credentials or JavaScript in this setting.
