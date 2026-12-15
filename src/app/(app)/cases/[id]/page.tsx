import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CASES } from '@/content/cases';
import { CRITERIA } from '@/content/rubric';
import { requireUser } from '@/lib/auth';
import { CaseWorkspace } from '@/features/cases/CaseWorkspace';
import { EvaluationCard, type EvalView } from '@/features/cases/EvaluationCard';

export const maxDuration = 60; // AI evaluation runs inside the submit action
export function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return params.then(({ id }) => ({ title: CASES.find((c) => c.id === id)?.title ?? 'Case' }));
}

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = CASES.find((x) => x.id === id);
  if (!c) notFound();
  const { supabase } = await requireUser();
  const [{ data: subs }, { data: draft }] = await Promise.all([
    supabase.from('case_submissions').select('id, attempt, status, evaluations(*)').eq('case_id', id).order('attempt', { ascending: false }),
    supabase.from('case_drafts').select('answer').eq('case_id', id).maybeSingle(),
  ]);
  const list = (subs ?? []) as { id: string; attempt: number; status: string; evaluations: Omit<EvalView, 'attempt'> | Omit<EvalView, 'attempt'>[] | null }[];
  const evals: EvalView[] = list.flatMap((s) => { const e = Array.isArray(s.evaluations) ? s.evaluations[0] : s.evaluations; return e ? [{ ...e, attempt: s.attempt }] : []; });
  const pending = list.find((s) => s.status !== 'evaluated');
  // Only public case fields are rendered; referenceNotes never reach the browser (test CASE-05).
  return (
    <main className="page">
      <Link href="/cases" className="text-sm text-mute">← All cases</Link>
      <h1 className="h1 mt-2">{c.title}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-1.5"><span className={`tag lvl-${c.level}`}>{c.level}</span><span className="tag">{c.domain}</span><span className="text-xs text-mute">about {c.minutes} min</span></div>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
        <section className="rounded-2xl bg-brand-soft/40 p-5">
          <h2 className="font-display text-lg font-bold">Situation</h2><p className="mt-1">{c.brief}</p>
          <h2 className="mt-4 font-display text-lg font-bold">Constraints</h2>
          <ul className="mt-1 list-disc pl-5">{c.constraints.map((x) => <li key={x}>{x}</li>)}</ul>
          <h2 className="mt-4 font-display text-lg font-bold">Data</h2>
          <div className="mt-1 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr>{c.table.head.map((h) => <th key={h} className="border-b border-slate-300 py-2 pr-3 text-mute">{h}</th>)}</tr></thead>
              <tbody>{c.table.rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className="border-b border-slate-200 py-2 pr-3">{v}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className="mt-3">{c.extra}</p>
          <h2 className="mt-4 font-display text-lg font-bold">Your task</h2><p className="mt-1 font-semibold">{c.question}</p>
          <details className="mt-3"><summary className="cursor-pointer font-semibold">How you’ll be scored</summary>
            <ul className="mt-2 space-y-1 text-sm">{CRITERIA.map((k) => <li key={k.key}><b>{k.label}.</b> 5 = {k.a5}</li>)}</ul>
          </details>
        </section>
        <section>
          <CaseWorkspace caseId={c.id} draft={(draft?.answer as Record<string, string> | undefined) ?? null} attemptsUsed={list.length} pendingId={pending?.id ?? null} />
          <div className="mt-8 grid gap-4">{evals.map((e) => <EvaluationCard key={e.id} e={e} />)}</div>
        </section>
      </div>
    </main>
  );
}
