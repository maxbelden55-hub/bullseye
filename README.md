# Bullseye

A daily numerical trivia and estimation game. Seven questions a day, each guess thrown as a dart.
Score = max(0, 100 − percentage error) per question, 700 max.

## Stack
Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · Framer Motion. SVG dartboard.

## Run
```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # production build
npm run build:preview  # single self-contained HTML file in dist-preview/ (for quick sharing)
```
Set `NEXT_PUBLIC_SITE_URL` to the public URL so share text links to it.

## Where things live
- `src/data/questions*.ts` — question bank (420 questions across 12 categories, each with answer, unit, category, difficulty, fact, source, approximation flag).
- `src/lib/range.ts` — builds each question's answer range: wide, usually starting at 0, with the answer at a varied (never central) position. Hidden in hard mode.
- `src/app/api/*` + `src/server/*` — server API: serves questions without answers, scores every throw, records one official daily play per player, crowd "typical guess", percentile, leaderboards, usernames, editor login and saving.
- `src/lib/client/` — `GameClient` used by the UI. `remote.ts` (the site) calls the API; `local.ts` (single-file preview) runs everything in the browser via `src/lib/api.ts`. The Vite preview build aliases `@/lib/client` and `@/lib/admin` to the local versions. Client components must never import `src/data` so answers stay off the browser bundle.
- `src/lib/schedule.ts` — deterministic daily scheduler shared by server and preview.
- `supabase/schema.sql` — database setup (paste into Supabase SQL Editor; safe to re-run).
- `src/lib/scoring.ts` — scoring, zones, dart placement (distance from centre = percentage error).
- `src/lib/daily.ts` — challenge numbering (#1 = 2026-12-07) and the local-midnight reset.
- `src/lib/storage.ts` — local persistence: in-progress games, daily/practice stats, streaks, settings.
- `src/components/` — Dartboard, Dart, QuestionCard, NumberInput, ScoreReveal, ProgressDots, FinalResults, Stats, Countdown, HowToPlay, Home, PracticeSetup, App.

## Daily schedule
Challenge #1 is a curated set. Other days are built in order from #1: on theme days 4 of the 7 questions come from the theme, the rest spread across categories (max 2 hard), always taking the least recently used questions, so nothing repeats within 3 weeks. Editors can pin a set for any date at `#admin`; built-in pins live in `CURATED` in `src/lib/schedule.ts`. With Supabase connected, each day's set is frozen in `daily_sets` the first time it is served.

## Gameplay extras
- 30-second timer per question (`SECONDS_PER_QUESTION` in `src/lib/config.ts`); the clock survives refreshes.
- Hard mode (no ranges), image share card (`src/lib/shareImage.ts`), theme days (`src/lib/themes.ts`).

## Online features (Supabase)
Set these in Vercel (Production), then redeploy:
- `NEXT_PUBLIC_SUPABASE_URL` (or `SUPABASE_URL`)
- `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_SECRET_KEY`): the `sb_secret_...` key or a legacy service_role key. Server only.
- `ADMIN_PASSWORD`: editor password.
Run `supabase/schema.sql` once in the SQL Editor. RLS is on with no policies, so only the server can read or write. Players are anonymous device ids (localStorage) with an optional username. Without these variables the game still works (server scoring, no shared scores) and the editor is disabled.

## Editor
Open the site with `#admin` on the end of the URL and sign in with `ADMIN_PASSWORD`. It lists, searches, edits, creates, retires and verifies questions, pins sets for specific dates, and schedules theme weeks. Changes are saved to Supabase (`questions`, `daily_sets`, `theme_weeks`) and reach players within about 30 seconds. Days that may already have been played keep their frozen set when unpinned. In the single-file preview the editor saves to localStorage instead.

## Not yet built (next phases)
- Real accounts (sign-in across devices). Today a player is one browser.
- The repo is public, so the question bank (with answers) can be read on GitHub; make the repo private or move questions fully into the database to close that.
