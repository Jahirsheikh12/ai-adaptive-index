# AI Adaptability Index

Author: Jahir
Type: Thoughtful Tech Experiment (Startup-grade Side Project)
Version: v1.0 (Convex Edition)

---

## 1. Summary

AI Adaptability Index is a polished web-based experiment that measures how well software developers are adapting to the AI era.

It DOES NOT predict job loss.
It measures adaptability and AI leverage behaviors (AI usage depth, learning velocity, automation mindset, stack modernity, etc.).

Positioning:

- AI won’t replace developers universally.
- Developers who integrate AI effectively may gain leverage.

This project is tied to Jahir’s personal identity and is intended to spark debate in a calm, optimistic + realistic way.

---

## 2. Goals

Primary goals:

- Spark thoughtful debate (not fear) about AI and developer workflows
- Create a shareable experience that spreads on X/Twitter and LinkedIn
- Collect anonymized aggregate insights (scores, roles, poll results) as a live “AI adaptability pulse”
- Showcase Jahir’s product thinking + engineering quality

Secondary goals:

- Convert visitors into followers (X, GitHub, LinkedIn)
- Provide an “insights” dashboard that is interesting enough to revisit/share
- Create a foundation that can later evolve into a startup product

---

## 3. Non-Goals

- Predicting layoffs / job loss timelines
- Claiming scientific employment forecasting
- Using ML to make authoritative predictions
- Collecting personal identifying information (PII)

---

## 4. Target Audience

Primary:

- Software engineers (junior to senior)
- AI-curious developers
- Builders on tech Twitter/X and LinkedIn

Secondary:

- Founders
- Recruiters
- Product/engineering leaders

---

## 5. MVP Feature Set (End-to-End)

### 5.1 Landing Page

- Clear hero and CTA: “Take the test”
- “What this is” + “How it works” sections
- “About the creator” section with Jahir links
- FAQ and disclaimer
- Crisp startup-grade aesthetic

Routes:

- `/` (Landing)

---

### 5.2 Assessment (Multi-step form)

Multi-step form with progress indicator, validation, animations.

Collect these inputs (all required unless noted):

1. Role
   - Frontend, Backend, Fullstack, Mobile, DevOps/SRE, Data/ML, Security, QA, Student/Entry-level, Other
2. Years of experience (0–1, 1–3, 3–5, 5–8, 8+)
3. Primary stack / environment (select up to 3)
   - JS/TS, React/Next, Node, Python, Java, Go, Rust, .NET, PHP, Ruby, Kotlin/Swift, AWS/GCP/Azure, Kubernetes, etc.
4. AI usage frequency
   - Never, Monthly, Weekly, Daily, Multiple times/day
5. AI usage depth (how you use AI)
   - Search/answers, Debugging, Refactoring, Writing tests, System design, Codegen, DevOps, Docs, etc. (multi-select)
6. Learning velocity
   - Rarely, Sometimes, Monthly, Weekly, Daily
7. Automation mindset
   - I avoid automation, I’m neutral, I automate when needed, I actively automate workflows
8. Upskilling consistency
   - Not currently, Occasionally, Regularly
9. Skill resilience (core fundamentals)
   - Low, Medium, High (self-assessed)
10. Optional: “Perspective mode” preference for results default
    - Balanced (default), Optimistic, Realist, Brutal, Corporate, Meme

Routes:

- `/test`

---

### 5.3 Scoring Engine (Deterministic, transparent)

Composite score 0–100 computed from weighted dimensions.

Dimensions and weights:

- AI Integration Depth: 25%
- Learning Velocity: 20%
- Automation Mindset: 15%
- Stack Modernity: 10%
- Skill Resilience: 10%
- Role Adaptability Weight: 20%

Rules:

- Pure deterministic scoring from inputs + small bounded variance (optional ±3) to avoid “robotic exactness”
- Clamp score to [0, 100]
- Provide explainable breakdown (per-dimension contributions)

Output:

- Final score (0–100)
- Category label (below)
- Breakdown (dimension scores + short explanation)
- Perspective-based verdict text

Category mapping:

- 0–40: Emerging Adapter
- 40–60: AI-Aware
- 60–75: Leverage Ready
- 75–90: AI-Integrated
- 90–100: AI-Native

---

### 5.4 Results Page

Show:

- Big score + category
- Short “Balanced Analysis” (default)
- Tabs for perspectives:
  - Balanced Analysis (default)
  - Optimistic
  - Realist
  - Brutal
  - Corporate
  - Meme

Include:

- “Disagree?” button that opens poll (see 5.5)
- Share section (see 5.7)
- Breakdown section: “How we calculated this” with dimension contributions
- CTA: “Take again” or “Compare with friends”

Routes:

- `/results/[submissionId]` (canonical, shareable)
- `/results` can redirect to latest local result or to `/test`

---

### 5.5 Debate Poll System

After seeing results:
Prompt:
“What do you think AI will do to developer roles?”

Options:

- Mostly augment developers
- Mostly replace junior roles
- Restructure teams significantly
- Overhyped / minimal impact
- Unsure / too early to tell

Behavior:

- One poll vote per submission (enforced server-side)
- Store poll response linked to submissionId
- Show live poll stats on results + insights page

---

### 5.6 Public Insights Dashboard

A public page with aggregate data (anonymized).

Show:

- Average score
- Score distribution buckets (0–40, 40–60, 60–75, 75–90, 90–100)
- Role averages (average score by role)
- AI usage frequency distribution
- Poll results distribution
- Total submissions count
- “Updated just now” (data fetched live)

Routes:

- `/insights`

Charts:

- Use lightweight charts (recharts or simple SVG/HTML bars)
- Keep UI minimal, consistent, and readable.

---

### 5.7 Shareability (Viral Engine)

Provide:

- “Share on X” button with prefilled text + URL
- “Copy link” button
- Dynamic OG image for each `/results/[submissionId]`
- Optional “Download card” (nice-to-have; if implemented, generate client-side canvas or provide image endpoint)

OG image requirements:

- Must include score, category, short verdict line, and “Built by Jahir”
- Must match the site’s design language
- Must render reliably in social previews

---

### 5.8 Analytics (Product-grade)

Integrate analytics (PostHog recommended).

Track events:

- test_started
- test_step_viewed (step number)
- test_completed
- result_viewed
- perspective_switched (which perspective)
- poll_opened
- poll_submitted (option)
- share_clicked (channel)
- copy_link_clicked

Also track:

- completion rate
- drop-off per step
- share conversion rate

Privacy:

- No PII
- Respect DNT if possible (optional)

---

## 6. Data + Backend (Convex)

Backend uses Convex for:

- Storing submissions
- Storing poll votes
- Serving aggregate insights queries

No authentication required for v1 (anonymous by default).

Security constraints:

- Never store user name/email
- Validate input server-side
- Rate limit basic abuse (optional v1.1)

---

## 7. Convex Data Model

Tables:

### submissions

Fields:

- createdAt: number (ms timestamp)
- role: string
- experienceBand: string
- stack: string[] (max 3)
- aiFrequency: string
- aiUsageDepth: string[] (multi-select)
- learningVelocity: string
- automationMindset: string
- upskillingConsistency: string
- skillResilience: string
- preferredPerspective: string
- score: number
- category: string
- breakdown: object (dimension contributions)
- hasPollVote: boolean (default false)

Indexes:

- by_createdAt (createdAt)
- by_role (role)

### pollVotes

Fields:

- createdAt: number
- submissionId: Id<"submissions">
- answer: string

Indexes:

- by_submissionId (submissionId)
- by_createdAt (createdAt)

---

## 8. API / Convex Functions

Mutations:

- createSubmission(input) -> submissionId
  - validates input
  - calculates score server-side using shared scoring lib
  - stores record
- submitPollVote({submissionId, answer}) -> ok
  - enforce one vote per submissionId
  - set submissions.hasPollVote = true

Queries:

- getSubmission({submissionId}) -> submission
- getInsights()
  - returns totals, averages, distributions, poll breakdown, role averages, ai frequency distribution

---

## 9. UX / Copy Tone

Tone: Optimistic + Realistic.

- “AI is leverage”
- “Adaptability compounds”
- Avoid doom or guaranteed predictions

Include a visible disclaimer:
“This is a thought experiment. It does not predict job displacement.”

---

## 10. Quality Bar / Acceptance Criteria

MVP is considered done when:

- A user can complete the test end-to-end and land on a shareable results URL
- Results are saved in Convex
- Poll can be submitted once per result and aggregated properly
- Insights dashboard shows live aggregates
- OG previews work for results pages
- Analytics events fire and are visible in PostHog
- Site is responsive and looks polished on mobile + desktop
- No PII is collected

---

## 11. Deployment

Hosting: Vercel
Backend: Convex (managed)

Environment variables:

- CONVEX_DEPLOYMENT
- NEXT_PUBLIC_CONVEX_URL
- NEXT_PUBLIC_POSTHOG_KEY
- NEXT_PUBLIC_POSTHOG_HOST (if needed)
- SITE_URL (for OG canonical URLs)

---
