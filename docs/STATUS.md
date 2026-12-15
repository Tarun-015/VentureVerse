# Project status

Updated 15 Dec 2026. Statuses: Not Started · In Progress · Implemented · Testing · Passed · Failed · Blocked.
"Passed" means the automated tests below were executed and passed. Flows that need a live Supabase project and API key are "Implemented" until you run them end to end.

| Milestone | Status | Evidence | Next action |
| --- | --- | --- | --- |
| M0.1 Repo, env validation, build | Passed | `npm run typecheck`, `npm run build`, env tests (3) | — |
| Database schema and security (RLS) | Passed | `npm run test:db`: 25 of 25 passed on Postgres | Run the migration in your Supabase project |
| Simulation engine and balance | Passed | 15 engine tests + 40 balance tests (5 strategies × 8 business scenarios) | Playtest with 5–8 students |
| AI evaluator logic | Passed | 11 tests: gate, quote check, clamping, injection hygiene, retry | Calibrate against human graders (README §6) |
| Scoring, XP, seasons | Passed | 4 tests | — |
| Accounts (sign-up, verify, log-in, reset UI, log-out, export, delete) | Implemented | Builds; delete and export covered by DB tests | Test end to end on your Supabase project; add a "forgot password" page |
| Landing page | Implemented | Visual check at 1280 px and 390 px | — |
| Academy (14 courses, quizzes, progress, domain cards) | Implemented | Visual check done | End-to-end test with a live account |
| Case Arena (9 cases, AI scoring, history, disputes) | Implemented | Visual check done | Add ANTHROPIC_API_KEY and run 5 real evaluations |
| Startup World (6 businesses + custom, 12 rounds, seasons, goals) | Implemented | Visual check at 1280 px and 390 px with sample games; no console errors | Play a full season live |
| Leaderboards (season, XP), achievements, profile | Implemented | Leaderboard privacy covered by DB tests | — |
| Admin screens (disputes, content, analytics) | Not Started | — | Next milestone |
| Password reset page | Not Started | Supabase supports it; page not built | Small task |
| Playwright end-to-end suite against live Supabase | Not Started | Config present | Needs a test Supabase project |
