import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { loadSummary } from '@/lib/summary';
import { WorldScene } from '@/components/WorldScene';
import { CASES } from '@/content/cases';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function Dashboard() {
  const { supabase } = await requireUser();
  const s = await loadSummary(supabase);
  const name = s.profile?.display_name?.split(' ')[0];
  const attempted = new Set(s.evaluations.map((e) => e.case_submissions?.case_id));
  const nextCase = CASES.find((c) => !attempted.has(c.id));
  const g = s.company.active?.state ?? null;
  const next: [string, string][] = [];
  if (!s.profile?.display_name) next.push(['Complete your profile', '/profile']);
  if (nextCase) next.push([`Solve a case: ${nextCase.title}`, `/cases/${nextCase.id}`]);
  next.push(g ? [`Play month ${g.round} of ${g.name}`, '/world'] : ['Found your startup in Startup World', '/world']);
  if (s.learning.quizzes < s.learning.total) next.push(['Take a quiz in the Academy', '/academy']);
  const levels = [
    { href: '/academy', tag: 'Level 1 · The Academy', big: `${s.learning.score}`, max: '/100', pctW: s.learning.score, line: `Learning score · ${s.learning.done} of ${s.learning.total} resources done` },
    { href: '/cases', tag: 'Level 2 · The Case Arena', big: s.cases.overall?.toFixed(1) ?? '–', max: '/5', pctW: (s.cases.overall ?? 0) * 20, line: `Case skill · ${s.cases.n} first attempt${s.cases.n === 1 ? '' : 's'} evaluated` },
    { href: '/world', tag: 'Level 3 · Startup World', big: s.company.latestScore?.toString() ?? '–', max: '/100', pctW: s.company.latestScore ?? 0, line: `Company performance · ${g ? `month ${g.round} of 12` : s.company.best !== null ? `best ${s.company.best}` : 'not founded yet'}` },
  ];
  return (
    <>
      <section className="bg-brand text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Don’t just study business. Run one{name ? `, ${name}` : ''}.</h1>
            <p className="mt-4 max-w-prose text-lg text-brand-soft">Learn from free university courses, practise on cases with feedback in under a minute, then run a startup of your choice, from a coffee brand to a school, for twelve months and live with your decisions.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/world" className="btn-accent">{g ? 'Back to your company' : 'Found your startup'}</Link>
              <Link href="/cases" className="inline-flex min-h-11 items-center rounded-lg border border-white/50 px-4 font-semibold">Solve a case</Link>
            </div>
          </div>
          <Link href="/world" aria-label="Open Startup World"><WorldScene state={g} /></Link>
        </div>
      </section>
      <main className="page">
        <h2 className="h2">Three levels, three separate scores</h2>
        <p className="muted">A struggling company never lowers your learning or case score.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {levels.map((l) => (
            <Link key={l.href} href={l.href} className="card flex flex-col gap-2 hover:border-brand">
              <b className="text-sm text-accent">{l.tag}</b>
              <span className="font-display text-4xl font-bold">{l.big}<span className="text-lg">{l.max}</span></span>
              <span>{l.line}</span>
              <span className="h-2 overflow-hidden rounded-full bg-slate-100"><i className="block h-full bg-brand" style={{ width: `${l.pctW}%` }} /></span>
            </Link>
          ))}
        </div>
        <h2 className="h2 mt-10">Next steps</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {next.slice(0, 3).map(([t, h]) => <Link key={h + t} href={h} className="card hover:border-brand"><b className="font-display text-lg">{t}</b><span className="mt-2 block text-mute">Open →</span></Link>)}
        </div>
        <p className="mt-8 text-sm text-mute">Level {s.xp.level} · {s.xp.into} of {s.xp.next} XP to the next level</p>
      </main>
    </>
  );
}
