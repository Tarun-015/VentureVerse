# VENTUREVERSE

**Don't just study business. Experience how business works.**

VENTUREVERSE is a web app for business students with three connected levels, one account and three separate scores:

| Level | What students do | How it's scored |
| --- | --- | --- |
| The Academy | Study 14 free courses (MIT, Wharton, Yale, Darden, Illinois, Michigan, Minnesota, Y Combinator), mark them done, take 3-question checks | Learning score /100 (40% completion, 60% quizzes) |
| The Case Arena | Solve 9 original business cases (Easy, Medium, Hard) in a structured form | AI scores 7 rubric criteria 1–5 and quotes the student's own words as evidence; app computes the weighted average |
| Startup World | Run a business of your choice (cold brew, streetwear, gadgets, a school, shop software, a gym, or a product you describe) for 12 monthly rounds in an animated 2D world; weekly ranked seasons | Company performance /100 from a deterministic, tested engine |

Also included: XP and levels, 8 achievements, weekly season and all-time XP leaderboards, a profile with a leaderboard opt-out, data export, account deletion.

---

## 1. Get it running on your computer (about 30 minutes)

You need: [Node.js 26 LTS](https://nodejs.org) (see `.nvmrc`), a free [Supabase](https://supabase.com) account, and an [Anthropic API key](https://console.anthropic.com) for case scoring (pay per use).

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
   Fill in the values from Supabase → Project Settings → API, and your Anthropic key.
   Never share `SUPABASE_SERVICE_ROLE_KEY` or `ANTHROPIC_API_KEY`, and never commit `.env.local`.
4. **Start it**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000, create an account, confirm the email, and you're in.

## 2. Put it live (about 15 minutes)

1. Push this folder to a GitHub repository.
2. In [Vercel](https://vercel.com), choose **Add New → Project**, import the repository.
3. Add the same environment variables as in `.env.local`, with `NEXT_PUBLIC_SITE_URL` set to your Vercel address.
4. Deploy. Then add that address to Supabase's Site URL and Redirect URLs (step 2 above).

Costs to expect: Supabase and Vercel have free tiers for a pilot. Vercel's free Hobby plan is for non-commercial use, so move to a paid plan before charging anyone, and check Supabase's current limits for your student numbers. The Anthropic API is billed per use; every AI call is logged in the `ai_calls` table so you can see real cost, and `AI_DAILY_LIMIT` caps calls per student per day.

## 3. Change the content yourself

Everything students see is in plain files under `src/content/`. Edit, save, and redeploy.

| To change… | Edit | Notes |
| --- | --- | --- |
| Courses and quizzes | `src/content/resources.ts` | Each needs a unique `id`. `answer` is the index of the correct option (0 = first). |
| Cases | `src/content/cases.ts` | Keep ids stable once students have answered. `referenceNotes` guide the AI evaluator and are never sent to the browser. |
| Rubric | `src/content/rubric.ts` | Change anchors or weights, then bump `RUBRIC_VERSION`. |
| Game balance | `PARAMS` in `src/lib/sim/engine.ts` | Run `npm test` afterwards: the balance tests check that good play still beats naive play. |
| XP and achievements | `src/lib/scoring/index.ts`, `src/lib/progress.ts` | |
| Colours and fonts | `src/app/globals.css` (`@theme`) | |

## 4. How it is built

- **Next.js 16 + React 19 + TypeScript + Tailwind CSS 4**: one app for pages and server logic.
- **Supabase**: Postgres database and sign-in. Row-level security on every table: students can read only their own rows.
- **Scored data is written only by the server.** Quiz scores, case evaluations, game rounds and XP are computed on the server and saved with the service key after the user is verified. A student cannot forge a score by calling the database directly; `supabase/tests/rls.test.mjs` proves it.
- **The game engine** (`src/lib/sim/engine.ts`) is a pure function with a seeded random generator. The server replays the stored state with the student's decisions; the browser never sends game state.
- **AI** (`src/lib/ai/`) is used only for case feedback and the round advisor. The app keeps only quotes that really appear in the answer, computes the overall score itself, neutralises prompt-injection attempts, and stores the model and prompt version with every evaluation.

```
src/
  app/            routes (pages)
  features/       each level's UI and server actions
  components/     WorldScene (animated HQ), CashChart, NavLinks
  content/        courses, cases, rubric  ← edit these
  lib/            engine, scoring, AI, Supabase clients, env validation
supabase/         migration, database security tests, dashboard settings
tests/unit/       engine, balance, evaluator, scoring, env tests
docs/             STATUS, DEVLOG, DECISIONS
```

## 5. Tests

```bash
npm test          # 30 unit tests: engine, 5,000-game balance run, AI evaluator, scoring, env
npm run test:db   # 25 database security tests on a throwaway Postgres (run as a non-root user)
npm run typecheck
npm run build
```
GitHub Actions runs all of these on every push (`.github/workflows/ci.yml`).

## 6. Before you invite real students

- Calibrate the AI grader: have two people score about 60 answers across 6 cases, compare with the AI, and adjust rubric wording until at least 85% of criterion scores land within 1 point of the humans. Until then, tell students scores are provisional.
- Connect a real email provider in Supabase (built-in email is rate-limited).
- Write a privacy notice. The app collects name, email, institution and answers, and is for students aged 18 and over.
- Review open disputes in the `score_disputes` table (an admin screen is the next milestone).

See `docs/STATUS.md` for what is done and what comes next.
