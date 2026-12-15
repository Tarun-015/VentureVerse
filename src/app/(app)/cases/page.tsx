import type { Metadata } from 'next';
import Link from 'next/link';
import { CASES } from '@/content/cases';
import { DOMAINS, type Level } from '@/content/types';
import { DOMAIN_META, parseDomain } from '@/content/domains';
import { requireUser } from '@/lib/auth';
import { CaseList } from '@/features/cases/CaseList';
import { DomainCards } from '@/components/DomainCards';

export const metadata: Metadata = { title: 'The Case Arena' };
const LEVELS: Level[] = ['Easy', 'Medium', 'Hard'];

export default async function CasesPage({ searchParams }: { searchParams: Promise<{ domain?: string; level?: string }> }) {
  const sp = await searchParams;
  const domain = parseDomain(sp.domain);
  const level = (LEVELS as string[]).includes(sp.level ?? '') ? (sp.level as Level) : 'All';
  const { supabase } = await requireUser();
  const { data } = await supabase.from('evaluations').select('overall, case_submissions(case_id)');
  const best = new Map<string, number>();
  for (const e of (data ?? []) as unknown as { overall: number; case_submissions: { case_id: string } | null }[]) {
    const id = e.case_submissions?.case_id; if (!id) continue;
    best.set(id, Math.max(best.get(id) ?? 0, Number(e.overall)));
  }
  const stats = DOMAINS.map((d) => {
    const cs = CASES.filter((c) => c.domain === d);
    const solved = cs.filter((c) => best.has(c.id)).length;
    return { domain: d, total: cs.length, done: solved, note: cs.length ? `${cs.length} case${cs.length === 1 ? '' : 's'} · ${solved} solved` : 'coming soon' };
  });
  const items = CASES
    .filter((c) => (domain === 'All' || c.domain === domain) && (level === 'All' || c.level === level))
    .map((c) => ({ id: c.id, title: c.title, domain: c.domain, level: c.level, minutes: c.minutes, question: c.question, best: best.get(c.id) ?? null }));
  const levelHref = (l: Level | 'All') => {
    const q = new URLSearchParams({ ...(domain === 'All' ? {} : { domain }), ...(l === 'All' ? {} : { level: l }) }).toString();
    return q ? `/cases?${q}` : '/cases';
  };
  return (
    <main className="page">
      <h1 className="h1">The Case Arena</h1>
      <p className="mt-2 max-w-prose muted">Read the situation, use the data, make a call. An AI evaluator scores your answer on seven criteria against a written rubric and quotes your own words as evidence. There is no single right answer: a well-argued different recommendation can score full marks.</p>
      <DomainCards base="/cases" stats={stats} active={domain} extra={level === 'All' ? {} : { level }} allNote={`${CASES.length} cases · ${best.size} solved`} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="h2">{domain === 'All' ? 'All cases' : <>{DOMAIN_META[domain].icon} {domain} cases</>}</h2>
        <nav aria-label="Difficulty" className="flex flex-wrap gap-2">
          {(['All', ...LEVELS] as const).map((l) => (
            <Link key={l} href={levelHref(l)} scroll={false} aria-current={l === level ? 'page' : undefined}
              className="chip">{l === 'All' ? 'Any level' : l}</Link>
          ))}
        </nav>
      </div>
      <CaseList items={items} />
    </main>
  );
}
