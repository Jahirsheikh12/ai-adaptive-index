# AI Adaptability Index — TASKS (Convex)

This is the end-to-end build checklist. Follow in order.

---

## Phase 0 — Decisions & Copy (1 day)

[x] Finalize name + domain (optional)
[x] Finalize question options (roles, stacks, etc.)
[x] Write perspective copy templates (Balanced, Optimistic, Realist, Brutal, Corporate, Meme)
[x] Define share text templates (X/Twitter)

Deliverables:

- `lib/constants.ts` with enums/options
- `lib/perspectives.ts` with copy generators

---

## Phase 1 — Repo Setup (0.5 day)

[x] Create Next.js 14+ project (TypeScript, App Router)
[x] Add TailwindCSS
[x] Add Framer Motion
[x] Add React Hook Form + Zod (validation)
[x] Add PostHog client setup
[x] Add Convex and initialize project

Deliverables:

- Project builds locally
- Tailwind + basic layout works
- Convex dev running (`npx convex dev`)

---

## Phase 2 — Convex Backend (1 day)

[x] Define schema in `convex/schema.ts` - submissions - pollVotes - indexes
[x] Create `convex/submissions.ts` - mutation: createSubmission - query: getSubmission
[x] Create `convex/polls.ts` - mutation: submitPollVote
[x] Create `convex/insights.ts` - query: getInsights (aggregations)
[x] Add server-side validation for all input fields
[x] Add one-vote-per-submission enforcement

Acceptance:

- Convex dashboard shows tables
- createSubmission + getSubmission work
- submitPollVote prevents duplicates
- getInsights returns valid aggregates

---

## Phase 3 — Scoring Engine (1 day)

[x] Implement `lib/scoring.ts` as pure functions: - calculateDimensionScores(input) - calculateFinalScore(dimensionScores) - getCategory(score) - buildBreakdown(dimensionScores, score, category)
[x] Ensure weights match PRD exactly
[x] Clamp score 0–100
[x] Optional: add bounded variance ±3 (toggleable)
[x] Add unit tests for scoring (Vitest or Jest)

Acceptance:

- Deterministic score outputs for known inputs
- Breakdown sums reasonably and matches weights

---

## Phase 4 — UI: Landing Page (0.5–1 day)

[x] Build `/` landing page sections: - Hero + CTA - What it is / How it works - About Jahir - FAQ - Disclaimer
[x] Add navbar (Home, Take Test, Insights)
[x] Add footer with links + disclaimer

Acceptance:

- Looks startup-grade
- Mobile responsive

---

## Phase 5 — UI: Test Flow (1–2 days)

[x] Build `/test` multi-step form
[x] Steps:
1 Role
2 Experience
3 Stack (max 3)
4 AI Frequency
5 AI Usage Depth (multi)
6 Learning Velocity
7 Automation Mindset
8 Upskilling Consistency
9 Skill Resilience
10 Preferred Perspective (optional)
[x] Add progress bar + step indicator
[x] Add validation per step
[x] Add smooth transitions with Framer Motion
[x] On submit: - call Convex createSubmission mutation - redirect to `/results/[submissionId]`

Acceptance:

- Works end-to-end from UI → Convex → results page redirect
- Validation prevents invalid submissions

---

## Phase 6 — UI: Results Page (1–2 days)

[x] Build `/results/[submissionId]`
[x] Fetch submission via Convex query getSubmission
[x] Display: - Score + category - Balanced analysis verdict (default) - Perspective tabs to switch text - Breakdown section (dimension contributions)
[x] Poll component: - “Disagree?” button opens modal/section - submit poll via Convex submitPollVote - show poll stats after submit (from getInsights or local aggregation)
[x] Share section: - Share on X (prefilled) - Copy link

Acceptance:

- Perspective switching tracks analytics
- Poll is one-time and updates UI
- Share links work

---

## Phase 7 — UI: Insights Dashboard (1 day)

[x] Build `/insights`
[x] Fetch aggregates via Convex getInsights query
[x] Show: - Total submissions - Average score - Distributions (score buckets) - Role averages - AI usage frequency distribution - Poll distribution
[x] Implement minimal charts (recharts or clean bar lists)

Acceptance:

- Updates live as new submissions arrive
- Looks clean and readable

---

## Phase 8 — OG Image System (1 day)

[x] Implement dynamic OG image for `/results/[submissionId]`
Option A (recommended): Next.js `app/og/results/[submissionId]/route.ts` using `next/og` (ImageResponse)
[x] OG image includes: - Score - Category - One-liner verdict - “Built by Jahir” - Site branding
[x] Add metadata in results page for OG tags (title, description, image URL)

Acceptance:

- When sharing results link, OG preview renders correctly

---

## Phase 9 — Analytics (0.5–1 day)

[x] Integrate PostHog: - client init in `providers` - capture events
[x] Track: - test_started - test_step_viewed - test_completed - result_viewed - perspective_switched - poll_opened - poll_submitted - share_clicked - copy_link_clicked

Acceptance:

- Events visible in PostHog live view

---

## Phase 10 — Polish & Quality (1–2 days)

[x] Loading screen between submit and results (2–3 seconds max)
[x] Accessibility: - keyboard navigation - focus states - readable contrast
[x] Responsive layout testing
[x] Error states: - invalid submissionId - Convex offline
[x] Performance: - avoid layout shift - optimize fonts/images
[x] Add `robots.txt`, sitemap (optional)
[x] Add consistent meta titles/descriptions

Acceptance:

- No broken flows
- Looks polished on mobile
- Handles errors gracefully

---

## Phase 11 — Deploy (0.5 day)
(Completed on February 27, 2026 with account-authenticated production deployment and verification.)

[x] Deploy Next.js to Vercel
[x] Set env vars (Convex, PostHog, SITE_URL)
[x] Connect domain (optional)
[x] Smoke test: - take test - results load - poll submit - insights update - OG image works

---

## Phase 12 — Launch (same day)
(Manual/external: post-deploy go-to-market activities.)

[ ] Prepare X/Twitter launch thread
[ ] Post with screenshot + link
[ ] Respond calmly to debate
[ ] Iterate based on feedback

---
