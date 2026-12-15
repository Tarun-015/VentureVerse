import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { loadSummary } from '@/lib/summary';
import { RESOURCES } from '@/content/resources';
import { CASES } from '@/content/cases';
import { ACHIEVEMENTS } from '@/lib/scoring';
import { date } from '@/lib/format';

export const metadata: Metadata = { title: 'My progress' };

const Bar = ({ label, value, max, text }: { label: string; value: number; max: number; text: string }) => (
  <div className="grid grid-cols-[minmax(110px,180px)_minmax(0,1fr)_44px] items-center gap-3 border-b border-slate-100 py-2">
    <span className="text-sm">{label}</span>
    <span className="h-2.5 overflow-hidden rounded-full bg-slate-100"><i className="block h-full bg-brand" style={{ width: `${(100 * value) / max}%` }} /></span>
    <span className="text-right font-display font-bold">{text}</span>
  </div>
);

export default async function ProgressPage() {
  const { supabase } = await requireUser();
  const s = await loadSummary(supabase);
  const { data: quiz } = await supabase.from('quiz_attempts').select('resource_id, correct, total');
  const passed = new Set((quiz ?? []).filter((q) => q.correct * 3 >= q.total * 2).map((q) => q.resource_id));
  const domains = [...new Set(RESOURCES.map((r) => r.domain))];
  return (
    <main className="page">
      <h1 className="h1">My progress</h1>
      <p className="muted">Three measures, kept apart on purpose.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card">
          <span className="text-xs text-mute">Learning score</span>
          <p className="font-display text-5xl font-bold text-brand">{s.learning.score}<span className="text-xl">/100</span></p>
          <p className="mb-2 text-xs text-mute">40% resources marked done (self-reported) + 60% quiz results</p>
          {domains.map((d) => { const rs = RESOURCES.filter((r) => r.domain === d); const ok = rs.filter((r) => passed.has(r.id)).length; return <Bar key={d} label={d} value={ok} max={rs.length} text={`${ok}/${rs.length}`} />; })}
        </section>
        <section className="card">
          <span className="text-xs text-mute">Case skill · first attempts, weighted by difficulty</span>
          <p className="font-display text-5xl font-bold text-brand">{s.cases.overall?.toFixed(1) ?? '–'}<span className="text-xl">/5</span></p>
          <p className="mb-2 text-xs text-mute">{s.cases.n} case{s.cases.n === 1 ? '' : 's'} evaluated</p>
          {s.cases.byCriterion.map((c) => <Bar key={c.key} label={c.label} value={c.value ?? 0} max={5} text={c.value?.toFixed(1) ?? '–'} />)}
        </section>
        <section className="card">
          <span className="text-xs text-mute">Company performance</span>
          <p className="font-display text-5xl font-bold text-brand">{s.company.best ?? '–'}<span className="text-xl">/100</span></p>
          <p className="mb-2 text-xs text-mute">Best finished company</p>
          <ul className="divide-y divide-slate-100 text-sm">
            {s.company.all.slice(0, 6).map((c) => <li key={c.id} className="flex justify-between gap-2 py-2"><span>{c.name} · {c.mode === 'season' ? c.season : 'free play'}</span><span className="font-semibold">{c.score ?? c.status}</span></li>)}
            {!s.company.all.length && <li className="py-2 text-mute">No companies yet. <Link className="underline" href="/world">Found one</Link>.</li>}
          </ul>
        </section>
      </div>
      <h2 className="h2 mt-10">Case history</h2>
      {s.evaluations.length ? (
        <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="text-mute"><tr><th className="py-2">Case</th><th>Attempt</th><th>Score</th><th>Date</th></tr></thead>
          <tbody>{[...s.evaluations].sort((a, b) => b.created_at.localeCompare(a.created_at)).map((e, i) => { const c = CASES.find((x) => x.id === e.case_submissions?.case_id); return <tr key={i} className="border-t border-slate-200"><td className="py-2"><Link className="underline" href={`/cases/${c?.id}`}>{c?.title}</Link></td><td>{e.case_submissions?.attempt}</td><td>{Number(e.overall).toFixed(1)}/5</td><td>{date(e.created_at)}</td></tr>; })}</tbody>
        </table></div>
      ) : <p className="mt-2 text-mute">No cases evaluated yet.</p>}
      <h2 className="h2 mt-10">Achievements</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ACHIEVEMENTS.map((a) => { const at = s.achievements.get(a.code); return (
          <div key={a.code} className={`rounded-xl border p-4 ${at ? 'border-brand bg-brand-soft/50' : 'border-slate-200 opacity-60'}`}>
            <b className="font-display">{a.name}</b><p className="text-sm text-mute">{at ? `Earned ${date(at)}` : a.hint}</p>
          </div>); })}
      </div>
    </main>
  );
}
