# Fanavera Prep — Engineering & Copilot Instructions

## Project Overview
Fanavera Prep is a gamified, offline-first, adaptive exam prep platform supporting multiple tracks (JAMB/WAEC, ICAN/Professional, IELTS/English Proficiency, Tech Certifications, After-School Prep).

## Tech Stack
- **Client (`apps/client`):** React Native, Expo, Expo Router, NativeWind v4 (Tailwind v3), react-native-reanimated, `expo-sqlite` / `react-native-mmkv` for offline storage. Supports both Mobile (Android/iOS) and Desktop Web (`.web.tsx` layouts).
- **Backend (`apps/api`):** Next.js App Router (API Route Handlers + Admin Dashboard), TypeScript, Prisma ORM, Supabase PostgreSQL.
- **Auth & Payments:** Supabase Auth (`Authorization: Bearer <token>` on mobile; never rely on HttpOnly cookies in React Native), Paystack (one-time/seasonal passes via webhook).

## Core Architectural Rules (ALWAYS FOLLOW)
1. **Cache-First AI (Zero Unnecessary Token Calls):**
   - Never call an LLM API during standard MCQ rendering or topic selection.
   - Explanations, hints, and per-option distractors live in PostgreSQL (`Item.explanationsJson` as `JSONB`) and sync down to the device.
   - Live AI grading is strictly limited to open-ended tasks (`ESSAY`, `SHORT_TEXT`, speaking transcripts) and must always be cached in `AiEvaluation`.
2. **Offline-First & Batch Event Sync:**
   - Save active exam/burst state locally on every answer.
   - Log user behaviour (`itemId`, `topicId`, `isCorrect`, `selectedOption`, `timeSpentMs`, `changedAnswerCount`, `hintUsed`, `sessionMode`) to a local queue and batch-POST to `/api/events`.
3. **Adaptive Engine = Pure SQL/TS:**
   - Compute `masteryScore`, `avgTimeMs`, and `nextReviewAt` (spaced repetition) deterministically in `UserTopicMastery`—do not ask an AI model what question to serve next.
4. **Dual-Platform UI (Mobile vs. Desktop Web):**
   - Keep business logic, timers, and API hooks platform-agnostic.
   - Use `.web.tsx` files or NativeWind breakpoints (`lg:`) when desktop layouts differ from mobile (e.g., mobile bottom sheet navigator vs. desktop pinned sidebar).
5. **Security & Payments:**
   - Always verify `x-paystack-signature` (HMAC-SHA512) before unlocking a pass in `POST /api/webhooks/paystack`.
   - Enforce rate limits on live AI grading endpoints.