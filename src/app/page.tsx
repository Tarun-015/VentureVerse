import type { Metadata } from 'next';
import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { ScenarioShowcase } from '@/components/ScenarioShowcase';
import { RESOURCES } from '@/content/resources';
import { CASES } from '@/content/cases';
import { DOMAINS } from '@/content/types';
import { SCENARIOS } from '@/lib/sim/scenarios';

export const metadata: Metadata = { title: { absolute: 'VENTUREVERSE · Learn business by running one' } };
export const dynamic = 'force-dynamic';

const Logo = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M3 4h6l4 11 4-11h6l-8 18h-4z" fill="#fff" /><circle cx="21" cy="5" r="3" fill="#ff5a3c" /></svg>
);

export default async function Landing({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const { deleted } = await searchParams;
  let signedIn = false;
  try {
    const { data } = await (await supabaseServer()).auth.getUser();
    signedIn = !!data.user;
  } catch { /* auth not configured: show the public page anyway */ }
  const primary = signedIn ? { href: '/dashboard', label: 'Go to your dashboard' } : { href: '/login?mode=signup', label: 'Create a free account' };
  const providers = [...new Set(RESOURCES.map((r) => r.provider.split(' on ')[0]!.split(' (')[0]!))].slice(0, 6);

  const levels = [
    { tag: 'Level 1 · The Academy', title: 'Learn from the best free courses', text: `${RESOURCES.length} hand-picked courses from universities and Y Combinator across ${DOMAINS.length} domains. Study, mark it done, then prove it with a short quiz.`, stat: `${RESOURCES.length} courses`, icon: '🎓' },
    { tag: 'Level 2 · The Case Arena', title: 'Practise on real-world cases', text: `${CASES.length} original business cases with real data. Write your recommendation and get rubric feedback on seven criteria in under a minute.`, stat: `${CASES.length} cases`, icon: '🧠' },
    { tag: 'Level 3 · Startup World', title: 'Run a company for a year', text: `Found a ${SCENARIOS.map((s) => s.title.toLowerCase()).slice(0, 3).join(', ')}, school or anything you can describe. Price, produce, market, hire, and live with the numbers.`, stat: `${SCENARIOS.length} businesses + your own`, icon: '🚀' },
  ];

  return (
    <>
      <header className="bg-brand text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold"><Logo />VENTUREVERSE</Link>
          <nav aria-label="Sections" className="hidden gap-1 text-sm font-semibold md:flex">
            <a href="#levels" className="rounded-md px-3 py-2 text-brand-soft hover:bg-white/10">How it works</a>
            <a href="#world" className="rounded-md px-3 py-2 text-brand-soft hover:bg-white/10">Startup World</a>
            <a href="#faq" className="rounded-md px-3 py-2 text-brand-soft hover:bg-white/10">FAQ</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {signedIn ? <Link href="/dashboard" className="btn-accent">Dashboard</Link> : <>
              <Link href="/login" className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-white/10">Log in</Link>
              <Link href="/login?mode=signup" className="btn-accent">Sign up free</Link>
            </>}
          </div>
        </div>
      </header>

      <main>
        {deleted && <p role="status" className="bg-green-50 px-4 py-3 text-center font-semibold text-green-800">Your account and all its data have been deleted.</p>}

        <section className="bg-brand text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div>
              <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">For business students · free</p>
              <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">Don’t just study business. Run one.</h1>
              <p className="mt-5 max-w-prose text-lg text-brand-soft">Learn from free university courses, sharpen your judgement on real-world cases, then found a startup in a living simulation and steer it through twelve months of rivals, surprises and payroll.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={primary.href} className="btn-accent text-lg">{primary.label}</Link>
                <a href="#levels" className="inline-flex min-h-11 items-center rounded-lg border border-white/50 px-4 font-semibold hover:bg-white/10">See how it works</a>
              </div>
              <dl className="mt-8 grid max-w-md grid-cols-3 gap-4">
                {[[String(RESOURCES.length), 'free courses'], [String(CASES.length), 'business cases'], [String(SCENARIOS.length + 1), 'ways to found']].map(([n, l]) => (
                  <div key={l}><dt className="sr-only">{l}</dt><dd><b className="block font-display text-3xl">{n}</b><span className="text-sm text-brand-soft">{l}</span></dd></div>
                ))}
              </dl>
            </div>
            <ScenarioShowcase />
          </div>
        </section>

        <section id="levels" className="page scroll-mt-4">
          <h2 className="h1 text-center">Three levels, three separate scores</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center muted">Each level builds a different skill and keeps its own score, so a struggling company never drags down what you’ve learned.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {levels.map((l) => (
              <article key={l.tag} className="card flex flex-col gap-3">
                <span className="text-4xl" aria-hidden="true">{l.icon}</span>
                <b className="text-sm text-accent">{l.tag}</b>
                <h3 className="font-display text-xl font-bold">{l.title}</h3>
                <p className="text-mute">{l.text}</p>
                <span className="mt-auto tag w-fit">{l.stat}</span>
              </article>
            ))}
          </div>
        </section>

        <section id="world" className="scroll-mt-4 bg-slate-50">
          <div className="page">
            <h2 className="h1">Startup World: pick a business, any business</h2>
            <p className="mt-3 max-w-prose muted">Every business runs on a tested economic engine. Make-and-sell companies juggle stock and spoilage; subscription businesses fight churn and capacity. Or describe your own product and we’ll build its market.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SCENARIOS.map((s) => (
                <div key={s.id} className="card">
                  <span className="text-3xl" aria-hidden="true">{s.icon}</span>
                  <h3 className="mt-2 font-display text-lg font-bold">{s.title}</h3>
                  <p className="text-sm text-mute">{s.blurb}</p>
                  <p className="mt-2 text-xs font-semibold text-brand">{s.kind === 'goods' ? 'Make and sell stock' : 'Monthly subscriptions'} · ₹{s.price.min.toLocaleString('en-IN')}–₹{s.price.max.toLocaleString('en-IN')} per {s.unit.one}</p>
                </div>
              ))}
              <div className="card border-dashed border-brand">
                <span className="text-3xl" aria-hidden="true">✏️</span>
                <h3 className="mt-2 font-display text-lg font-bold">Your own idea</h3>
                <p className="text-sm text-mute">Dog treats, coding classes, a cloud kitchen: name it, set a typical price, choose one-off or monthly payments.</p>
              </div>
            </div>
            <ol className="mt-10 grid gap-4 md:grid-cols-4">
              {[['Found', 'Pick a business and name your company. ₹15 lakh in the bank.'], ['Decide', 'Each month set price, quality, marketing, production or capacity, and hiring.'], ['Face the market', 'Rivals, demand and surprise events respond. Cash moves exactly as your choices say.'], ['Learn why', 'See what drove each result, ask the AI advisor, and compete in weekly ranked seasons.']].map(([t, d], i) => (
                <li key={t} className="rounded-2xl bg-white p-5 shadow-sm"><b className="font-display text-3xl text-accent">{i + 1}</b><h3 className="mt-1 font-display text-lg font-bold">{t}</h3><p className="text-sm text-mute">{d}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="page">
          <h2 className="h2">Courses from</h2>
          <p className="mt-3 flex flex-wrap gap-2">{providers.map((p) => <span key={p} className="tag text-sm">{p}</span>)}</p>
          <p className="mt-2 text-sm text-mute">Links go to the providers’ own pages. VENTUREVERSE is not affiliated with them.</p>
        </section>

        <section id="faq" className="page scroll-mt-4 pt-0">
          <h2 className="h2">Questions</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              ['Is it free?', 'Yes. The courses we link to are free to study (some charge for certificates), and VENTUREVERSE itself is free.'],
              ['Who is it for?', 'Business, management and engineering students aged 18 and over who want practice making real decisions.'],
              ['Does AI decide my score?', 'Game numbers come from a deterministic, tested engine. AI scores case answers against a written rubric and quotes your own words as evidence; you can dispute any score.'],
              ['What happens to my data?', 'Only you see your work. Leaderboards show your display name only, and you can hide yourself, download everything or delete your account any time.'],
            ].map(([q, a]) => (
              <details key={q} className="card"><summary className="cursor-pointer font-display text-lg font-bold">{q}</summary><p className="mt-2 text-mute">{a}</p></details>
            ))}
          </div>
        </section>

        <section className="bg-brand text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-12">
            <div>
              <h2 className="font-display text-3xl font-bold">Your first company is twelve months away.</h2>
              <p className="mt-2 text-brand-soft">Sign up, pick a business and play your first month in under five minutes.</p>
            </div>
            <Link href={primary.href} className="btn-accent text-lg">{signedIn ? primary.label : 'Start for free'}</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-4 py-6 text-sm text-mute">
          <span>© {new Date().getFullYear()} VENTUREVERSE · Cases and companies are fictional.</span>
          <span className="flex gap-4"><Link href="/login">Log in</Link><Link href="/login?mode=signup">Sign up</Link></span>
        </div>
      </footer>
    </>
  );
}
