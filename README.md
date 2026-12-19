# VENTUREVERSE

**An EdTech platform for business education. Don't just study business: run one.**

[![CI](https://github.com/Tarun-015/VentureVerse/actions/workflows/ci.yml/badge.svg)](https://github.com/Tarun-015/VentureVerse/actions/workflows/ci.yml)

**Live:** https://venture-verse-roan.vercel.app

VENTUREVERSE takes a business student from learning a concept, to applying
it on a realistic case, to living with the consequences in a simulated
company. It is one platform with one account, three connected learning
levels, and a separate score for each, so a struggling company never drags
down a student's learning or case score.

---

## 🎓 The learning experience

| Level | Pedagogy | What students do | How progress is measured |
| --- | --- | --- | --- |
| **1 · The Academy** | Learn | Study 14 free courses from MIT OpenCourseWare, Wharton, Yale, Darden, Illinois, Michigan, Minnesota and Y Combinator, across 7 business domains. Mark each done and take a 3-question check. | Learning score /100 (40% completion, 60% quiz results) |
| **2 · The Case Arena** | Apply | Solve 9 original business cases (3 Easy, 4 Medium, 2 Hard) in a structured answer form: problem, analysis, recommendation. | AI feedback on a 7-criterion rubric, scored 1–5, quoting the student's own words as evidence. The app, not the AI, computes the weighted average. |
| **3 · Startup World** | Experience | Found a business (cold brew, streetwear, phone accessories, a school, shop software, a gym, or one they describe) and run it for 12 monthly rounds in an animated 2D world: pricing, production, marketing, hiring, cash. | Company performance /100 from a deterministic, tested simulation engine |

**Domains covered:** Product, Marketing, Finance, Strategy, Operations, HR,
Entrepreneurship.

**Case rubric:** problem understanding, analytical thinking, data
interpretation, creativity, feasibility, business impact, quality of
reasoning.

### Engagement and motivation

- **XP and levels** earned across all three levels
- **8 achievements**: First verdict, Scholar, Sharp analyst, All-rounder, In the black, Never out of stock, Survived a year, Season player
- **Weekly ranked seasons** in Startup World: everyone in a season faces the same market, with one ranked run per week, so the leaderboard is fair
- **Leaderboards** for the weekly season and all-time XP, with an opt-out on the profile page
- **Progress page** and a dashboard that suggests the next step

### Trust and fairness

- **Scores can't be forged.** Quiz results, case evaluations, game rounds and XP are computed and written only by the server, after the student's identity is verified. Database security tests prove a student can't write a score directly.
- **AI is a tutor, not the judge of record.** AI writes case feedback and the in-game advisor's explanations. The app keeps only quotes that really appear in the student's answer, computes the overall score itself, neutralises prompt-injection attempts, and records the model and prompt version with every evaluation. Students can dispute a score.
- **The simulation is deterministic.** The game engine is a pure function with a seeded random generator; the server replays every decision, and the browser never sends game state.
- **Students own their data.** They can download everything (JSON export) or delete their account.

---

## 🏗️ How it is built

| Layer | Technology |
| --- | --- |
| App (pages + server logic) | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Database and sign-in | Supabase (Postgres + Auth) with row-level security on every table |
| AI feedback | Anthropic API (Claude) |
| Hosting | Vercel |
| Tests | Vitest, a Postgres security suite, a route smoke test, Playwright (landing page) |

```
src/
  app/            routes: landing, login, (app)/ dashboard, academy, cases, world, leaderboard, progress, profile
  features/       each level's UI and server actions
  components/     WorldScene (animated HQ), CashChart, DomainCards, NavLinks
  content/        courses, cases, rubric, domains  ← edit these
  lib/            simulation engine, scoring, AI, Supabase clients, env validation
supabase/         database migration, security tests, dashboard settings
tests/
  unit/           engine, balance, evaluator, scoring, env
  smoke/          every route must load or redirect, never return a server error
  e2e/            Playwright checks of the public pages
docs/             STATUS, DEVLOG, DECISIONS
```

---

## 💻 Run it on your computer (about 30 minutes)

You need [Node.js 26](https://nodejs.org) (see `.nvmrc`), a free
[Supabase](https://supabase.com) account, and an
[Anthropic API key](https://console.anthropic.com) for case scoring (pay per use).

1. **Install packages**
   ```bash
   npm install
   ```
2. **Create the database**
   - In Supabase, create a new project (pick the region closest to your students, for example Mumbai).
   - Open **SQL Editor**, paste the whole of `supabase/migrations/0001_init.sql`, and press **Run**.
   - Follow the four steps in `supabase/config.md` (site URL, redirect URLs, email template, SMTP).
3. **Add your keys**
   ```bash
   cp .env.example .env.local
   ```
   Fill in the values from Supabase → **Project Settings → API**, and your Anthropic key.
   Never share `SUPABASE_SERVICE_ROLE_KEY` or `ANTHROPIC_API_KEY`, and never commit `.env.local`.
4. **Start it**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000, create an account, confirm the email, and you're in.

Without an Anthropic key the platform still works, but cases are not scored.

---

## 🚀 Put it live (about 15 minutes)

1. In [Vercel](https://vercel.com), choose **Add New → Project** and import this repository.
2. **Add the environment variables** under **Project → Settings → Environment Variables** (for Production and Preview):

   | Variable | Required | Where to find it |
   | --- | :-: | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase → Project Settings → API |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase → Project Settings → API |
   | `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase → Project Settings → API (secret) |
   | `NEXT_PUBLIC_SITE_URL` | ✅ | Your Vercel address, e.g. `https://venture-verse-roan.vercel.app` |
   | `ANTHROPIC_API_KEY` | for case scoring | console.anthropic.com |
   | `EVAL_MODEL`, `ADVISOR_MODEL`, `AI_DAILY_LIMIT` | optional | defaults in `.env.example` |

3. **Redeploy.** Variables starting with `NEXT_PUBLIC_` are built into the app, so a new deployment is needed after adding them.
4. Add the Vercel address to Supabase's **Site URL** and **Redirect URLs** (see `supabase/config.md`).

If the Supabase variables are missing, the landing page still works, every
other page sends visitors to the log-in page, and the log-in page explains
that accounts aren't available yet.

**Costs.** Supabase and Vercel have free tiers suitable for a pilot. Vercel's
free Hobby plan is for non-commercial use, so move to a paid plan before
charging anyone, and check Supabase's limits against your student numbers.
The Anthropic API is billed per use: every AI call is logged in the
`ai_calls` table so you can see the real cost, and `AI_DAILY_LIMIT` caps
calls per student per day.

---

## ✏️ Change the content yourself

All learning content is in plain files under `src/content/`. Edit, save, and redeploy.

| To change… | Edit | Notes |
| --- | --- | --- |
| Courses and quizzes | `src/content/resources.ts` | Each needs a unique `id`. `answer` is the index of the correct option (0 = first). |
| Cases | `src/content/cases.ts` | Keep ids stable once students have answered. `referenceNotes` guide the AI evaluator and are never sent to the browser. |
| Rubric | `src/content/rubric.ts` | Change anchors or weights, then bump `RUBRIC_VERSION`. |
| Domains | `src/content/domains.ts` | Icons and one-line descriptions |
| Game balance | `PARAMS` in `src/lib/sim/engine.ts` | Run `npm test` afterwards: the balance tests check that good play still beats naive play. |
| XP and achievements | `src/lib/scoring/index.ts`, `src/lib/progress.ts` | |
| Colours and fonts | `src/app/globals.css` (`@theme`) | |

Course links point to the providers' own pages. Check them each term:
providers occasionally move or retire courses.

---

## 🧪 Tests and CI

```bash
npm test             # 75 unit tests: engine, balance (5 strategies × 8 scenarios), AI evaluator, scoring, env
npm run test:db      # 25 database security tests on a throwaway Postgres (run as a non-root user)
npm run test:smoke   # every route loads or redirects; run against a started server
npm run typecheck
npm run build
npm run e2e          # Playwright checks of the public pages
```

GitHub Actions (`.github/workflows/ci.yml`) runs on every push and pull
request: install, typecheck, unit tests, database security tests, a secret
scan, the production build, and the route smoke test.

---

## ✅ Before you invite real students

- **Calibrate the AI grader.** Have two people score about 60 answers across 6 cases, compare with the AI, and adjust rubric wording until at least 85% of criterion scores land within 1 point of the humans. Until then, tell students scores are provisional.
- **Connect a real email provider** in Supabase; the built-in email is rate-limited.
- **Publish a privacy notice.** The platform collects name, email, institution and answers, and is for students aged 18 and over.
- **Review score disputes** in the `score_disputes` table (an admin screen is the next milestone).

---

## 🛣️ Roadmap

- Admin screens: score disputes, content, learner analytics
- Password reset page
- End-to-end tests against a test Supabase project
- Instructor dashboards and class cohorts

See `docs/STATUS.md` for milestone status and `docs/DECISIONS.md` for the reasoning behind design choices.

---

## 👨‍💻 Author

**Tarun Chaudhary**

_Last updated: December 2026._
