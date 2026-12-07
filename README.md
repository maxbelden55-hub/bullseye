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
- `src/lib/api.ts` — game service: daily selection, practice selection, answer reveal. All async, so it can be swapped for a server/Supabase implementation without UI changes.
- `src/lib/scoring.ts` — scoring, zones, dart placement (distance from centre = percentage error).
- `src/lib/daily.ts` — challenge numbering (#1 = 2026-12-07) and the local-midnight reset.
- `src/lib/storage.ts` — local persistence: in-progress games, daily/practice stats, streaks, settings.
- `src/components/` — Dartboard, Dart, QuestionCard, NumberInput, ScoreReveal, ProgressDots, FinalResults, Stats, Countdown, HowToPlay, Home, PracticeSetup, App.

## Daily schedule
Challenge #1 is a curated set. Other days are built in order from #1: on theme days 4 of the 7 questions come from the theme, the rest spread across categories (max 2 hard), always taking the least recently used questions, so nothing repeats within 3 weeks. Editors can pin a set for any date at `#admin`; built-in pins live in `CURATED` in `src/lib/api.ts`.

## Gameplay extras
- 30-second timer per question (`SECONDS_PER_QUESTION` in `src/lib/config.ts`); the clock survives refreshes.
- Hard mode (no ranges), image share card (`src/lib/shareImage.ts`), theme days (`src/lib/themes.ts`).

## Editor
Open the site with `#admin` on the end of the URL. It lists, searches, edits, creates, retires and verifies questions, pins sets for specific dates, and schedules theme weeks. Until a backend exists, changes are kept in that browser's localStorage (`src/lib/adminStore.ts`) and can be exported/imported as JSON. There is no login yet, so it must move behind real auth before launch.

## Not yet built (next phases)
- Server-side scoring and answer storage (answers currently ship in the client bundle).
- Accounts/usernames, leaderboards, percentiles.
- Server-side storage for the editor, plus login.
- Percentile ("you beat X% of players") and average-guess markers, which need shared results.
