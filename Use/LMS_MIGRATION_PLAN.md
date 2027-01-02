# LMS Migration Plan: Use to Fanavera Prep

## Goal

Use this reference for three things: the public homepage and visual patterns, LMS learner/admin workflows, and selected architectural patterns. Adapt them to Fanavera Prep while keeping its mobile and desktop-web experiences distinct. Treat `Use/` as a reference, not code to copy: it is a Next.js 14/Supabase app, while Fanavera uses Expo Router/React Native for the client and Next.js/Prisma for the API.

## What to carry forward

**In scope:** public homepage composition and reusable visual patterns; learner dashboard, course catalog, course detail, lesson navigation/player, saved learning progress, quizzes, course administration, and organization course assignment.

**Explicitly out of scope:** SabiStok branding or copy; stocks, NGX, investing, brokers, market feeds/charts, stock simulators, trading actions, and any stock-specific models, routes, data, or assets. Also exclude unrelated stock dashboards. Keep `Use/` intact as the historical reference; exclude these features from Fanavera rather than deleting archived source. Study groups, achievements, and conversational tutoring remain optional follow-up features.

Reference screens and behavior:

- Public homepage composition: [`Use/app/page.tsx`](./app/page.tsx), [`Hero.tsx`](./components/home/Hero.tsx), [`HowItWorks.tsx`](./components/home/HowItWorks.tsx), [`CoursePath.tsx`](./components/home/CoursePath.tsx), [`WhyAndCommunity.tsx`](./components/home/WhyAndCommunity.tsx), and [`FinalCta.tsx`](./components/home/FinalCta.tsx)
- Public navigation, mobile menu, footer selection, theme tokens, and reusable UI styles: [`Navbar.tsx`](./components/common/Navbar.tsx), [`FooterSelector.tsx`](./components/common/FooterSelector.tsx), [`globals.css`](./app/globals.css), and `Use/components/ui/`
- Learner home and metrics: [`Use/app/dashboard/page.tsx`](./app/dashboard/page.tsx), [`DashboardClient.tsx`](./app/dashboard/DashboardClient.tsx)
- Course list, detail, and lesson player: [`Use/app/dashboard/courses/page.tsx`](./app/dashboard/courses/page.tsx), [`[courseId]/page.tsx`](./app/dashboard/courses/[courseId]/page.tsx), [`LessonClient.tsx`](./app/dashboard/courses/[courseId]/lesson/[lessonId]/LessonClient.tsx)
- Course/lesson authoring and organization tools: `Use/app/admin/courses/`, `Use/app/api/admin/`, and `Use/app/api/progress/route.ts`
- Original Supabase tables and RLS: [`Use/database/supabase_db.sql`](./database/supabase_db.sql)

## UI and architecture borrowing policy

- Adapt the homepage's **section rhythm**: clear hero/primary CTA, how-it-works, learning paths, benefits/community proof, and a closing CTA. Reconcile this with Fanavera's existing homepage sections for courses, careers, services, blog, FAQ, pricing, and the LMS showcase; do not create duplicate sections.
- Borrow the modular composition, responsive navigation patterns, reusable card/form/progress/quiz primitives, and separation between public pages, learner workspace, and administration.
- Restyle those patterns in Fanavera's established visual identity and validate them against current desktop/mobile layouts. Do not copy SabiStok copy, stock imagery, literal stock curriculum, green/orange branding, or hard-coded XP/leaderboard/testimonial examples. Use live data where available and honest empty states otherwise.
- Keep Fanavera's Expo client, `.web.tsx` platform split, Prisma schema, API handlers, and Supabase Auth flow. Do not transplant Next.js/Supabase UI routes or old Supabase tables as a second implementation.

## Fanavera architecture to preserve

- **Authentication:** continue using Supabase Auth. Mobile requests use `Authorization: Bearer <token>` through the existing API client; do not copy the reference app's cookie-based server auth.
- **B2C exam and professional prep:** `Track -> Subject -> Topic -> Item`, with `Subscription` passes. The legacy `/get-courses` adapter already exposes Tracks as course-shaped data for the current client.
- **Organization LMS:** `Course -> Lesson -> Enrollment`, with Organization, Membership, and Cohort scoping. Instructor and admin endpoints already exist under `/api/tenant/[orgSlug]/`.
- **Learning signals:** `MediaProgress` and `/api/activity/sync` cover lesson playback; `AttemptEvent`, `UserTopicMastery`, `UserStats`, `AiEvaluation`, and `/api/events` cover practice and adaptive learning.

Use the existing models and endpoints before adding new ones. Do not restore the reference Supabase tables or create a second source of truth.

## Important modeling decision

The reference has self-paced `courses` and `lessons`. Fanavera has matching `Course` and `Lesson` models, but `Enrollment.organizationId` is currently required and organization assignment is the implemented enrollment path. Before enabling self-enrollment for standalone courses, choose one of these paths:

1. **Organization-only courses:** keep the current enrollment model and membership checks; migrate the reference course flow into the tenant LMS.
2. **Standalone individual courses (recommended if the old learner flow is meant for all Fanavera users):** make organization scope explicitly optional for individual-course enrollments, while retaining strict organization/course matching for tenant enrollments. Add the self-enrollment/access API and migration only after defining whether these courses are free or use the existing Track pass/payment model.

Do not silently treat a Track subscription as a Course enrollment. They have different content, progress, and access rules.

## Implementation phases

### 1. Adapt the public homepage and design system

Review the reference homepage against Fanavera's existing `app/index.web.tsx`, `components/web/public-homepage.tsx`, and `components/web/marketing-page.tsx`. Keep Fanavera's current content requirements and brand; selectively adapt the old page's storytelling sequence, responsive composition, reusable cards, and interaction patterns. Keep marketing content separate from the signed-in LMS workspace and preserve dedicated pages/navigation rather than turning the homepage into a jump-link menu.

**Done when:** one coherent Fanavera homepage retains its LMS/course discovery, careers, services, blog, FAQ, pricing, and calls to action; no stock/trading content or fabricated social proof remains; desktop and mobile-web layouts are checked independently.

### 2. Complete the learner UI foundation

The current worktree already has refreshed mobile and desktop-web dashboard, catalog, and “My courses” screens. Continue from those screens rather than rebuilding them:

- Mobile: `app/(tabs)/`, `screens/home/home.screen.tsx`, and `screens/courses/`
- Desktop web: `app/(tabs)/_layout.web.tsx` and the `.web.tsx` dashboard/catalog variants

Next, complete course detail and lesson-player screens for each platform. Web should use a desktop course layout with a persistent lesson list; mobile should use a focused player with compact lesson navigation. Keep shared API/data behavior platform-agnostic.

**Done when:** catalog -> course detail -> lesson/player works on both platforms, with distinct desktop and mobile layouts, loading/empty/error states, and no fabricated course or completion metrics.

### 3. Define API contracts and access checks

- Use the existing tenant instructor/admin APIs for organization-owned course and lesson authoring.
- Add or adapt learner endpoints for published course detail, lessons, enrollment, and the current learner's progress. Check `Enrollment` and organization membership on the server for every protected lesson/progress operation.
- Keep the legacy Track adapter available for existing mobile consumers during migration; replace its usage only when the new client flow is verified.
- Validate lesson ownership against the requested course and organization. Never trust a client-supplied user ID or organization ID.

**Done when:** API tests cover unauthenticated access, cross-organization access, unpublished content, valid enrollment, and invalid course/lesson combinations.

### 4. Migrate learning progress and quizzes

- Use `MediaProgress` plus `/api/activity/sync` for video position, watched time, and completion; preserve offline capture and batch sync on mobile.
- Use the existing deterministic practice pipeline (`Item`, `/api/events`, and `UserTopicMastery`) for MCQ learning. Keep explanations/distractors stored and synced; do not call AI during ordinary lesson rendering or question selection.
- Use `AiEvaluation` only for supported open-ended grading, with caching and rate limits.
- The reference's `quiz_results`, `user_progress`, and generated-per-click AI quizzes do not have a one-to-one safe copy. Define quiz ownership and scoring rules, then map them to Fanavera's item/evaluation models instead of re-creating the old Supabase schema.

**Done when:** lesson resume/completion survives reload and offline/online transitions; quiz attempts are persisted once, attributed to the authenticated user, and reflected in the learner dashboard.

### 5. Add authoring and learner administration

Extend the existing instructor/admin portal for course, lesson, publishing, and assignment workflows. Reuse its organization-scoped endpoints and forms; do not port the old `/admin` Supabase CRUD pages as a second admin application.

**Done when:** instructors can create/edit/publish ordered lessons, administrators can assign courses to authorized students, and published content is visible only under the intended access rules.

### 6. Optional parity features

Only after the core course flow is stable, decide whether to add achievements, study groups, comments/Q&A, and a conversational tutor. Fanavera currently has `Question`/`Answer` for item discussions, but no direct equivalents for the reference's achievement catalog or group chat. Add Prisma models and APIs only for features explicitly kept in scope. Any tutor must remain separate from normal course rendering and follow existing AI caching/rate-limit rules.

## Suggested delivery order

1. Confirm the homepage adaptation direction and the individual-course vs. organization-only decision above.
2. Reconcile the reference homepage sections with Fanavera's existing page and brand.
3. Agree on the learner API contract and course access rules.
4. Finish the mobile and desktop course-detail/player flows.
5. Wire playback/progress and quiz state to Prisma-backed APIs.
6. Complete course authoring/assignment and focused tests.
7. Revisit optional parity features separately.

## Verification checklist

- `npx tsc --noEmit`
- `npm run build:web` and `npx expo export --platform android`
- Focused API tests for auth, tenant isolation, enrollment, and progress
- Browser checks at desktop and phone widths; native checks for lesson resume and offline sync
- Confirm the legacy Track catalog, Supabase authentication, Paystack access, and existing marketing routes still work
- Search migrated UI/content for stock, NGX, broker, market-feed, and trading references; none should ship in Fanavera LMS or homepage
