# Development log

## 13 Dec 2026
- Wrote the project blueprint and a hosted prototype covering all three levels.
- Started the production codebase: Next.js 16, Supabase, TypeScript strict.
- Ported the simulation engine to TypeScript; tuned balance so a do-nothing, overspending or overpricing strategy fails and an adaptive strategy beats a fixed one (5,000 seeded games).
- Database: user-data tables with row-level security; scored records are server-written only; one active company per student; one ranked run per student per week; leaderboard functions expose names and scores only; self-service account deletion.
- AI evaluator: gate before paid calls, verified evidence quotes, scores clamped, overall computed in code, prompt-injection delimiter hardening, one retry, daily cap, cost log.
- Built every page: landing, auth, dashboard, Academy, Case Arena, case workspace with autosave, Startup World with animated HQ, progress, leaderboards, profile, data export.
- Content: 14 verified free courses, 9 original cases with worked reference notes.

## 15 Dec 2026
- Upgraded to Node.js 26 LTS, npm 12 and TypeScript 7; CI reads the Node version from `.nvmrc`.
- Restored the public landing page at `/` (it had been replaced by a copy of the Case Arena page, so the site opened on log-in).
- Academy and Case Arena: domain cards are now links filtered on the server (`?domain=`, `?level=`), so they work before JavaScript loads and can be bookmarked. Course and case cards show progress; marking a course done reports save errors instead of failing silently.
- Startup World: the engine now runs any business. Six preset scenarios on two tested models (make-and-sell goods; monthly subscriptions with churn and capacity) plus a custom product the student describes. Goals per run, scenario-specific events, staff and wording, and a "how this business works" guide.
- Profile: read-only profile card with stats and achievements; editing is behind an "Edit profile" button.
- Balance tests now run on every scenario (40 tests); 8 new engine tests for scenarios.
