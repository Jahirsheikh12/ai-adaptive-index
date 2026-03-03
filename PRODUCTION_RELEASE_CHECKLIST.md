# Production Release Checklist

This checklist is for shipping `AI Adaptability Index` to production with the current stack: Next.js 16, Convex, Vercel, PostHog, and dynamic OG routes.

## 1. Preflight

- Confirm the working tree is clean or intentionally staged.
- Run `npm install` if dependencies changed.
- Regenerate Convex bindings after backend/schema changes:

```bash
npx convex codegen
```

- Run the full local verification suite:

```bash
npm test
npm run lint
npm run build
```

## 2. Production Environment Variables

Set these in the production environment before deploy:

```env
NEXT_PUBLIC_CONVEX_URL=https://<your-prod-project>.convex.cloud
NEXT_PUBLIC_CONVEX_SITE_URL=https://<your-prod-project>.convex.site
NEXT_PUBLIC_SITE_URL=https://<your-production-domain>
NEXT_PUBLIC_POSTHOG_KEY=<optional-posthog-project-key>
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

Notes:

- `NEXT_PUBLIC_SITE_URL` must be the final canonical production URL or sitemap, robots, result metadata, and sharing previews will point to the wrong host.
- `NEXT_PUBLIC_POSTHOG_KEY` is optional. Without it, analytics events fail closed and the app still works.
- `NEXT_PUBLIC_CONVEX_URL` must point to the production Convex deployment, not the local dev deployment from `.env.local`.

## 3. Convex Production Readiness

- Create or select the production Convex deployment.
- Push the current schema and functions to production.
- Verify the production deployment includes the new submission fields:
  - `aiAdoptionBlocker`
  - `workflowMaturity`
  - scenario question fields
  - `recommendations`
  - `archetype`
  - `badges`
- Verify benchmark and insights queries are available:
  - `submissions.getSubmissionBenchmark`
  - `insights.getInsights`

Recommended commands:

```bash
npx convex deploy
npx convex codegen
```

## 4. Vercel Deployment

- Confirm the Vercel project is linked to this repository.
- Confirm the framework is detected as `nextjs` from [vercel.json](/Users/jahiruddinsheikh/Developer/ai-adaptive-index/vercel.json).
- Add the production environment variables in Vercel.
- Deploy a preview build first.
- Open the preview and verify:
  - `/`
  - `/test`
  - `/results`
  - `/insights`
  - `/og/results/[submissionId]`

## 5. Manual QA

### Assessment flow

- Complete the test with `Never` AI usage.
- Complete the test with `Daily` or `Multiple times/day` AI usage.
- Confirm conditional questions appear and disappear correctly.
- Confirm a successful submit routes to a result page.

### Result page

- Confirm score reveal, benchmark cards, archetype, badges, and recommendations render.
- Confirm `Retake delta` appears after a second run in the same browser.
- Confirm compare mode works with a pasted result link and with a raw result ID.
- Confirm `Clear compare` exits compare mode.
- Confirm share text and copy-link behavior work.
- Confirm poll submission still works once per submission.

### Insights page

- Confirm role, experience, and AI usage filters update the page and URL.
- Confirm active filter chips match the selected filters.
- Confirm charts remain readable on desktop and mobile widths.

### Metadata and share previews

- Open a result page and inspect page metadata.
- Verify the OG image route renders without error.
- Share a preview link in a test environment and confirm:
  - score
  - category
  - archetype
  - benchmark text

## 6. Data and Analytics Checks

- Verify PostHog receives the new events if analytics is enabled:
  - `benchmark_viewed`
  - `action_plan_viewed`
  - `retake_detected`
  - `compare_opened`
  - `compare_shared`
  - `insights_filter_changed`
- Confirm events are not firing repeatedly from a single passive page load.
- Confirm no PII is sent in analytics payloads.

## 7. SEO and Canonical Checks

- Confirm [app/robots.ts](/Users/jahiruddinsheikh/Developer/ai-adaptive-index/app/robots.ts) uses the production `NEXT_PUBLIC_SITE_URL`.
- Confirm [app/sitemap.ts](/Users/jahiruddinsheikh/Developer/ai-adaptive-index/app/sitemap.ts) points at the production domain.
- Confirm result metadata uses the correct production URL.

## 8. Performance and Reliability

- Load `/test`, `/results/[submissionId]`, and `/insights` on mobile and desktop.
- Confirm no blocking loading state persists when Convex is healthy.
- Confirm the app behaves gracefully when analytics is disabled.
- Confirm the app behaves gracefully when compare IDs or submission IDs are invalid.

## 9. Launch Decision

Only ship production when all are true:

- `npm test` passes
- `npm run lint` passes
- `npm run build` passes
- Convex production deployment is updated
- Production environment variables are correct
- Manual QA for test, result, compare, insights, and OG previews is complete

## 10. Rollback Plan

If the release fails after deploy:

- Revert the production deployment to the last known good commit in Vercel.
- Roll back Convex functions if the failure is schema/query related.
- Recheck production environment variables before redeploying.
- Validate `/results/[submissionId]` and `/insights` first, since they depend most on live data.
