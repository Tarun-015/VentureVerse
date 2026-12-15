import type { Metadata } from 'next';
import { RESOURCES } from '@/content/resources';
import { DOMAINS } from '@/content/types';
import { DOMAIN_META, parseDomain } from '@/content/domains';
import { requireUser } from '@/lib/auth';
import { AcademyClient } from '@/features/academy/AcademyClient';
import { DomainCards } from '@/components/DomainCards';

export const metadata: Metadata = { title: 'The Academy' };

export default async function AcademyPage({ searchParams }: { searchParams: Promise<{ domain?: string }> }) {
  const domain = parseDomain((await searchParams).domain);
  const { supabase } = await requireUser();
  const [{ data: progress }, { data: attempts }] = await Promise.all([
    supabase.from('resource_progress').select('resource_id, done'),
    supabase.from('quiz_attempts').select('resource_id, correct, total'),
  ]);
  const best: Record<string, { correct: number; total: number }> = {};
  for (const a of attempts ?? []) if (!best[a.resource_id] || a.correct > best[a.resource_id]!.correct) best[a.resource_id] = { correct: a.correct, total: a.total };
  const done = (progress ?? []).filter((p) => p.done).map((p) => p.resource_id);
  const doneSet = new Set(done);
  const stats = DOMAINS.map((d) => {
    const rs = RESOURCES.filter((r) => r.domain === d);
    const finished = rs.filter((r) => doneSet.has(r.id)).length;
    return { domain: d, total: rs.length, done: finished, note: `${rs.length} course${rs.length === 1 ? '' : 's'} · ${finished} done` };
  });
  // Correct answers and explanations stay on the server until the quiz is submitted (test ACAD-04).
  const list = RESOURCES.filter((r) => domain === 'All' || r.domain === domain).map(({ quiz, ...r }) => ({ ...r, quiz: quiz.map(({ q, options }) => ({ q, options })) }));
  const totalHours = list.reduce((s, r) => s + r.hours, 0);
  return (
    <main className="page">
      <h1 className="h1">The Academy</h1>
      <p className="mt-2 max-w-prose muted">Hand-picked free courses from universities and Y Combinator. Pick a domain, study on the provider’s site, mark it done here, then take the short check. Quizzes move your learning score most.</p>
      <DomainCards base="/academy" stats={stats} active={domain} allNote={`${RESOURCES.length} courses · ${done.length} done`} />
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="h2">{domain === 'All' ? 'All courses' : <>{DOMAIN_META[domain].icon} {domain}</>}</h2>
        <p className="text-sm text-mute">{domain !== 'All' && `${DOMAIN_META[domain].blurb} · `}{list.length} course{list.length === 1 ? '' : 's'} · about {totalHours} hours</p>
      </div>
      <AcademyClient key={domain} resources={list} done={done} best={best} />
      <p className="mt-6 text-sm text-mute">Coursera’s free audit option varies by course and region; check each course page.</p>
    </main>
  );
}
