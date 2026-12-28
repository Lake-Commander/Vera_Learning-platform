# Fanavera Prep API

The Next.js API uses Prisma with Supabase PostgreSQL. Supabase Auth issues the
JWTs used by Expo clients as `Authorization: Bearer <access-token>`; database
access stays on the server.

## Configure and run

1. Configure `backend/.env.local` using the variable names in
   `backend/.env.example`; Prisma's config loads `.env.local` for CLI commands.
2. Set `DATABASE_URL` to the Supabase pooler URL (transaction pooling on port
   6543) and `DIRECT_URL` to the direct database URL on port 5432. Keep the
   database password server-side.
3. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in the backend environment, and
   `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in the project
   root `.env`. Use only the public anon key in Expo; never bundle a service
   role key. Configure Supabase Auth's email confirmation template to include
   `{{ .Token }}` so the six-digit OTP screen can verify sign-ups. To send
   Auth emails through Brevo, configure Brevo's SMTP credentials in Supabase
   Auth's custom SMTP settings; the backend does not call Brevo directly.
   For the Next.js Resume Builder and interview practice pages, also set
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the backend
   environment. The browser Supabase client uses these public values to obtain
   an access token; API requests send it as a Bearer token.
4. Configure `PAYSTACK_SECRET_KEY` for payments and `OPENROUTER_API_KEY` for
   paid open-answer grading. The grader uses OpenRouter's automatic low-cost
   routing and permits at most 10 uncached evaluations per user per UTC day.
5. In Supabase Storage, create a public bucket named `avatars`. Then run these
   policies in the Supabase SQL Editor so signed-in users can only access the
   object metadata, upload, or replace the avatar under their own Auth user ID.
   The public bucket setting allows avatar images to load without signing in.

   ```sql
   create policy "Users can view their own avatar object"
   on storage.objects for select to authenticated
   using (
     bucket_id = 'avatars'
     and (storage.foldername(name))[1] = auth.uid()::text
   );

   create policy "Users can upload their own avatar"
   on storage.objects for insert to authenticated
   with check (
     bucket_id = 'avatars'
     and (storage.foldername(name))[1] = auth.uid()::text
   );

   create policy "Users can update their own avatar"
   on storage.objects for update to authenticated
   using (
     bucket_id = 'avatars'
     and (storage.foldername(name))[1] = auth.uid()::text
   )
   with check (
     bucket_id = 'avatars'
     and (storage.foldername(name))[1] = auth.uid()::text
   );
   ```

   Profile images are stored at `<auth-user-id>/avatar`; the app uses the
   bucket's public URL. Keep the Supabase service-role key out of the client.
6. From `backend/`, create/update the database schema and generated client:

   ```bash
   npx prisma generate && npx prisma db push
   ```

7. Seed the global JAMB and AWS Cloud tracks (40 MCQs total):

   ```bash
   npm run db:seed
   ```

   The seed uses stable IDs and unique slugs, so it can be safely rerun.
8. Run the backend with `npm run backend:dev`; it listens on port 3001. Run
   Expo separately with `npm start`.

## Deployment links

The Supabase CLI project is initialized in `backend/supabase/` and linked to
the existing Supabase project `Vera`. The Vercel project `fanavera-prep` is
linked to this GitHub repository with `backend/` as its root, Next.js as its
framework, and Node.js 22.x. A push to the connected `master` branch can
trigger a Vercel production deployment. The backend build runs
`prisma generate` before `next build`; the generated client is intentionally
gitignored and should not be committed. `backend/vercel.json` keeps the
frontend's repository-root API proxy rules from being applied to the backend
project itself.

Vercel Production environment variables are not stored in the repository. Add
them from `backend/` with `npx vercel env add <NAME> production`; enter values
at the CLI prompt rather than putting secrets in source control or chat. The
backend needs `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`,
`SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `PAYSTACK_SECRET_KEY`; set the browser
Supabase variables to the corresponding URL and anon key. Configure
`CORS_ORIGINS` for the deployed client origins. `OPENROUTER_API_KEY` is not
configured in the current local environment and must be added separately to
enable live grading.

`db push` creates/updates tables but does not transfer documents from MongoDB.
Export and transform existing users/content, map legacy document identifiers to UUIDs, then
import the records in foreign-key order before switching production traffic.
Supabase Auth users must exist before their matching `public.User` rows are
created; authenticated API calls upsert those profile rows automatically.

## API

- `GET /api/burst?trackId=<uuid>&mode=daily5|lightning|boss`: returns cached
  item explanations and selects due/weak, medium, and confidence items without
  calling an LLM.
- `POST /api/events`: accepts `{ "events": [...] }`, persists the batch and
  recalculates mastery, spaced review dates, XP, and streaks transactionally.
  Events use `DAILY_5`, `LIGHTNING_60S`, `BOSS_BATTLE`, or `TOPIC_PRACTICE`
  for `sessionMode`.
- `POST /api/activity/sync`: accepts `{ "events": [...], "progress": {...} }`
  with up to 100 `VIDEO_CHECKPOINT`, `SIMULATION`, or `SCENARIO` events and the
  current lesson playback progress. It upserts `MediaProgress` and appends
  `ActivityEvent` records in one transaction. Send the Supabase access token as
  a Bearer token; lesson IDs are stored as strings to support existing lesson
  identifiers.
- `GET /api/jobs?location=...&jobType=...&search=...`: lists active postings
  with optional case-insensitive filters.
- `POST /api/jobs/apply`: requires a Supabase Bearer token and saves or updates
  the signed-in user's application status for an active posting.
- `GET|POST /api/resumes`: lists the signed-in user's resumes and creates or
  updates structured JSON resume content. `POST /api/resumes/ats` runs and
  caches an ATS score for an owned resume.
- `POST /api/ai/grade`: accepts `{ "itemId": "...", "answerText": "..." }`
  for ESSAY, SHORT_TEXT, and INTERVIEW items. Normalized answers are checked
  against the per-user cache before OpenRouter is called; successful structured
  rubric results are persisted. Live evaluations are limited to 10 per user
  per UTC day.
- `POST /api/webhooks/paystack`: configure this URL in Paystack. It verifies
  the raw request body with `x-paystack-signature` HMAC-SHA512 before activating
  a pass using `metadata.userId`, `metadata.trackId`, and optional
  `metadata.durationDays`. A unique payment reference belongs to a
  `PaymentTransaction`; its subscriptions link to it so a multi-track checkout
  can use one reference.
- Existing `/api/v1` client routes remain as compatibility adapters over
  Track/Subject/Topic/Item and Subscription records.

Marketing content is served at `/blog`, `/blog/[slug]`, and `/offers`.
Published blog posts and currently active offers are read through Prisma and
revalidated hourly. Blog post Markdown is rendered without enabling raw HTML.

The browser-only `components/CheckpointYouTubePlayer.tsx` accepts a YouTube
video ID, lesson ID, Supabase access token, and pre-generated checkpoints.
It disables native controls and keyboard seeking, limits forward seeking to
`maxUnlockedSec`, and syncs on pause/checkpoint or every 20 seconds while
playing.

The B2C Resume Builder at `/resume` includes a live preview, browser print-to-PDF
export, and cached ATS review. `/interviews` loads only `INTERVIEW` items from
the burst endpoint and returns STAR-structured AI feedback.

Tenant data uses `Organization`, active `Membership` records, `Cohort`,
organization-scoped `Course`, `Lesson`, and `Enrollment`. Use
`requireOrgMember(req, orgSlugOrId, allowedRoles)` from `lib/tenant.ts` before
serving organization data. Parent-facing handlers should also call
`requireLinkedStudent` so a `PARENT` membership can access only linked students
who are active student members of that same organization.
Tenant UI requests use the Supabase browser session's access token in the
`Authorization` header. The admin CSV form currently validates and prepares
email rows; connect it to the organization's email invitation workflow to
deliver invites.

The Vercel Python recommendation endpoint is `POST /api/recommend` in
`backend/api/recommend.py`. Deploy with `backend/` as the Vercel project root,
installing `backend/requirements.txt`. It requires `DATABASE_URL` on Supabase's
transaction pooler (port 6543), `SUPABASE_URL`, and `SUPABASE_ANON_KEY`. Send a
Supabase bearer token and a JSON body such as
`{ "behavioral_features": { "accuracy": 0.72, "avg_time_ms": 41000 } }`.
The function retrieves the authenticated user's latest `AiEvaluation` score
and numeric rubric fields itself, then logs its numeric feature snapshot,
selected source, confidence, and predicted track in `RecommendationDecision`
for weekly retraining. Deploy the Prisma schema before enabling recommendation
logging. It loads `api/model.joblib` once per warm
container; the artifact must expose `predict_proba` and ordered feature names
(either `feature_names_in_` or a `{ "model": ..., "feature_names": [...] }`
bundle), and its class labels must be track slugs. Confidence below 0.80 or an
absent model returns the LLM fallback response. The caller should invoke the
LLM teacher on fallback and persist either decision for the weekly retraining
workflow.

Tracks, subjects, topics, and items are created through Prisma or Supabase SQL.
MCQ options, cached hints/explanations, and AI rubrics are PostgreSQL JSONB.
Cached MCQ explanations use `hint`, `summary`, and a `perOption` object keyed
by option ID; each option contains its explanation and may include a `trapTag`.
The burst route returns this JSON with each item so clients can cache it for
offline use.
Course prices use major currency units; the payment API converts them to
Paystack minor units using `PAYSTACK_CURRENCY_DECIMALS`.
